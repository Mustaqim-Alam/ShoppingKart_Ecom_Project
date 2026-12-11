import { stripe } from "../app.js";
import { tryCatch } from "../Middlewares/error.js";
import { Coupon } from "../Models/coupon.js";
import { User } from "../Models/user.js";
import { findCoupon, parseShippingInfo, priceCart } from "../Utils/checkout.js";
import ErrorHandler from "../Utils/utilityClass.js";

// Starts a card payment for the cart. The amount is worked out here from database
// prices, never taken from the client. The order itself is created by POST /order/new
// once the payment has succeeded.
export const createPaymentIntent = tryCatch(async (req, res, next) => {
  if (!process.env.STRIPE_KEY)
    return next(new ErrorHandler("Card payments aren't available right now", 503));

  const { items, coupon, shippingInfo } = req.body;
  const shipping = parseShippingInfo(shippingInfo);
  const priced = await priceCart(items, coupon);
  const customer = await User.findById(req.user!._id).select("name");

  const paymentIntent = await stripe.paymentIntents.create({
    amount: priced.total * 100, // paise
    currency: "inr",
    automatic_payment_methods: { enabled: true },
    description: `ShoppingKart order (${priced.orderItems.length} item${priced.orderItems.length > 1 ? "s" : ""})`,
    // Checked again when the order is created
    metadata: { userId: req.user!._id },
    shipping: {
      name: customer?.name ?? "Customer",
      address: {
        line1: shipping.address,
        city: shipping.city,
        state: shipping.state,
        postal_code: String(shipping.pincode),
        country: "IN",
      },
    },
  });

  return res.status(200).json({
    success: true,
    clientSecret: paymentIntent.client_secret,
    total: priced.total,
  });
});

export const newCoupon = tryCatch(async (req, res, next) => {
  const { coupon, amount } = req.body;

  if (!coupon || !amount)
    return next(new ErrorHandler("Enter both coupon & amount", 400));

  await Coupon.create({ code: coupon, amount });

  res.status(200).json({
    success: true,
    message: `Coupon ${coupon} created successfully`,
  });
});

export const applyDiscount = tryCatch(async (req, res, next) => {
  const { coupon } = req.query;
  if (typeof coupon !== "string" || !coupon.trim())
    return next(new ErrorHandler("Enter a coupon code", 400));

  const discount = await findCoupon(coupon);

  if (!discount) return next(new ErrorHandler("Invalid coupon code!", 400));

  res.status(200).json({
    success: true,
    discount: discount.amount,
    code: discount.code,
  });
});

export const allCoupon = tryCatch(async (req, res, next) => {
  const coupons = await Coupon.find({});

  if (!coupons) return next(new ErrorHandler("Coupon not available", 400));

  res.status(200).json({
    success: true,
    coupons,
  });
});

export const deleteCoupon = tryCatch(async (req, res, next) => {
  const { id } = req.params;

  const coupon = await Coupon.findById(id);

  if (!coupon) return next(new ErrorHandler("Invalid Coupon Id", 400));

  await coupon.deleteOne();

  return res.status(200).json({
    success: true,
    message: `Coupon ${coupon.code} deleted succesfully`,
  });
});
