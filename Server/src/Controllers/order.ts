import { Request } from "express";
import { myCache, stripe } from "../app.js";
import { isOwnerOrAdmin } from "../Middlewares/auth.js";
import { tryCatch } from "../Middlewares/error.js";
import { Order } from "../Models/order.js";
import {
  parseShippingInfo,
  priceCart,
  reserveStock,
  restoreStock,
} from "../Utils/checkout.js";
import { invalidCache } from "../Utils/features.js";
import ErrorHandler from "../Utils/utilityClass.js";
import { NewOrderRequestBody } from "../Types/types.js";

/** Refunds a Stripe payment; logs instead of failing the request if Stripe is unreachable. */
const refund = async (paymentIntentId: string) => {
  try {
    await stripe.refunds.create({ payment_intent: paymentIntentId });
    return true;
  } catch (err) {
    console.error("Stripe refund failed for", paymentIntentId, err);
    return false;
  }
};

// POST /order/quote: the server's price for a cart (what the checkout page shows)
export const quoteOrder = tryCatch(async (req, res) => {
  const { items, coupon } = req.body;
  const priced = await priceCart(items, coupon);
  return res.status(200).json({ success: true, ...priced });
});

// POST /order/new: places an order. Totals are recomputed from the database;
// card orders must carry a Stripe payment that succeeded for exactly that total.
export const newOrder = tryCatch(
  async (req: Request<{}, {}, NewOrderRequestBody>, res, next) => {
    const { items, coupon, shippingInfo, paymentMethod, paymentIntentId } = req.body;
    // The order always belongs to the signed-in user
    const user = req.user!._id;

    if (paymentMethod !== "cod" && paymentMethod !== "card")
      return next(new ErrorHandler("Choose a payment method", 400));

    const shipping = parseShippingInfo(shippingInfo);
    const card = paymentMethod === "card";

    // Card: check the payment is this user's, unused and paid BEFORE anything can
    // refund it, so nobody can trigger a refund of someone else's payment.
    let paidAmount = 0;
    if (card) {
      if (typeof paymentIntentId !== "string" || !paymentIntentId.startsWith("pi_"))
        return next(new ErrorHandler("Missing card payment", 400));
      if (await Order.exists({ paymentIntentId }))
        return next(new ErrorHandler("This payment was already used for an order", 409));

      const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
      if (intent.metadata?.userId !== user)
        return next(new ErrorHandler("This payment belongs to another account", 403));
      if (intent.status !== "succeeded")
        return next(new ErrorHandler("The card payment hasn't gone through", 402));
      paidAmount = intent.amount;
    }

    let priced;
    try {
      priced = await priceCart(items, coupon);
    } catch (err) {
      // Paid, but the cart is no longer valid (sold out, coupon removed): give the money back
      if (card) await refund(paymentIntentId!);
      throw err;
    }

    if (card) {
      if (paidAmount !== priced.total * 100) {
        await refund(paymentIntentId!);
        return next(
          new ErrorHandler("Prices changed while you were paying. You've been refunded; please check out again.", 409)
        );
      }
    }

    try {
      await reserveStock(priced.orderItems);
    } catch (err) {
      if (card) await refund(paymentIntentId!);
      throw err;
    }

    let order;
    try {
      order = await Order.create({
      shippingInfo: shipping,
      user,
      orderItems: priced.orderItems,
      subTotal: priced.subTotal,
      tax: priced.tax,
      shippingCharge: priced.shippingCharge,
      discount: priced.discount,
      total: priced.total,
      coupon: priced.coupon,
      paymentMethod,
      paymentStatus: card ? "paid" : "pending",
      paymentIntentId: card ? paymentIntentId : undefined,
      });
    } catch (err) {
      // e.g. the same payment submitted twice at once: the unique index stops the
      // second order, so put its stock back (the first order keeps the payment)
      await restoreStock(priced.orderItems);
      if ((err as { code?: number }).code === 11000)
        return next(new ErrorHandler("This payment was already used for an order", 409));
      throw err;
    }

    await invalidCache({
      product: true,
      order: true,
      admin: true,
      userId: user,
      productId: priced.orderItems.map((i) => i.productId),
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      orderId: String(order._id),
    });
  }
);

export const myOrders = tryCatch(async (req, res) => {
  const user = req.user!._id;

  const key = `my-orders-${user}`;
  let orders = [];

  if (myCache.has(key)) orders = JSON.parse(myCache.get(key) as string);
  else {
    orders = await Order.find({ user }).sort({ createdAt: -1 });
    myCache.set(key, JSON.stringify(orders));
  }

  return res.status(200).json({
    success: true,
    orders,
  });
});

export const getSingleOrder = tryCatch(async (req, res, next) => {
  const { id } = req.params;

  const key = `order-${id}`;

  let order;

  if (myCache.has(key)) order = JSON.parse(myCache.get(key) as string);
  else {
    order = await Order.findById(id).populate("user", "name");
    if (!order) return next(new ErrorHandler("Order not found!", 404));
    myCache.set(key, JSON.stringify(order));
  }

  // `user` is populated ({ _id, name }), or a plain id if the user was deleted
  const ownerId = order.user?._id ?? order.user;
  if (!isOwnerOrAdmin(req, ownerId))
    return next(new ErrorHandler("You can only view your own orders", 403));

  res.status(200).json({
    success: true,
    order,
  });
});

export const allOrders = tryCatch(async (req, res) => {
  const key = `all-orders`;
  let orders = [];
  if (myCache.has(key)) orders = JSON.parse(myCache.get(key) as string);
  else {
    orders = await Order.find().sort({ createdAt: -1 }).populate("user", "name");
    myCache.set(key, JSON.stringify(orders));
  }

  return res.status(200).json({
    success: true,
    orders,
  });
});

// PUT /order/:id (admin): Processing -> Shipped -> Delivered
export const proccessOrders = tryCatch(async (req, res, next) => {
  const { id } = req.params;
  const order = await Order.findById(id);
  if (!order) return next(new ErrorHandler("Order not found", 404));

  if (order.status === "Processing") order.status = "Shipped";
  else if (order.status === "Shipped") {
    order.status = "Delivered";
    // Cash on delivery is collected at the door
    if (order.paymentMethod === "cod") order.paymentStatus = "paid";
  } else
    return next(new ErrorHandler(`A ${order.status.toLowerCase()} order can't move forward`, 400));

  await order.save();

  await invalidCache({
    product: false,
    order: true,
    admin: true,
    userId: order.user,
    orderId: String(order._id),
  });

  res.status(200).json({
    success: true,
    message: `Order marked as ${order.status.toLowerCase()}`,
  });
});

// PUT /order/:id/cancel (owner or admin): only before it ships. Restocks and refunds card payments.
export const cancelOrder = tryCatch(async (req, res, next) => {
  const order = await Order.findById(req.params.id);
  if (!order) return next(new ErrorHandler("Order not found", 404));
  if (!isOwnerOrAdmin(req, order.user))
    return next(new ErrorHandler("You can only cancel your own orders", 403));
  if (order.status !== "Processing")
    return next(new ErrorHandler(`This order has already been ${order.status.toLowerCase()}`, 400));

  order.status = "Cancelled";
  order.cancelledAt = new Date();
  if (order.paymentMethod === "card" && order.paymentStatus === "paid" && order.paymentIntentId) {
    if (await refund(order.paymentIntentId)) order.paymentStatus = "refunded";
  }
  await order.save();
  await restoreStock(order.orderItems.map((i) => ({ productId: i.productId, quantity: i.quantity ?? 0 })));

  await invalidCache({
    product: true,
    order: true,
    admin: true,
    userId: order.user,
    orderId: String(order._id),
    productId: order.orderItems.map((i) => String(i.productId)),
  });

  return res.status(200).json({
    success: true,
    message:
      order.paymentStatus === "refunded"
        ? "Order cancelled. Your refund is on its way (5-7 working days)."
        : "Order cancelled",
  });
});

export const deleteOrder = tryCatch(async (req, res, next) => {
  const { id } = req.params;

  const order = await Order.findById(id);

  if (!order) return next(new ErrorHandler("Order not found!", 404));

  await order.deleteOne();

  await invalidCache({
    product: false,
    order: true,
    admin: true,
    userId: order.user,
    orderId: String(order._id),
  });

  return res.status(200).json({
    success: true,
    message: "Order deleted successfully",
  });
});
