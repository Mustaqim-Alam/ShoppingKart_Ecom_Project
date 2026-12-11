// Checkout maths and stock handling. Prices always come from the database:
// the client only says which products and how many.
import mongoose from "mongoose";
import { Coupon } from "../Models/coupon.js";
import { Product } from "../Models/product.js";
import ErrorHandler from "./utilityClass.js";

export const TAX_RATE = 0.18;
export const FREE_SHIPPING_THRESHOLD = 1000;
export const SHIPPING_FEE = 200;
const MAX_LINES = 50;
const MAX_QUANTITY = 20;

export type CartLine = { productId: string; quantity: number };

export type PricedOrder = {
  orderItems: { productId: string; name: string; photo: string; price: number; quantity: number }[];
  subTotal: number;
  tax: number;
  shippingCharge: number;
  discount: number;
  total: number;
  coupon?: string;
};

export type ShippingInfo = {
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: number;
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Coupon by code, ignoring case. */
export const findCoupon = (code: string) =>
  Coupon.findOne({ code: new RegExp(`^${escapeRegex(code.trim())}$`, "i") });

/** Validates the cart lines and merges repeated products. */
const normaliseLines = (items: unknown): CartLine[] => {
  if (!Array.isArray(items) || items.length === 0)
    throw new ErrorHandler("Your cart is empty", 400);
  if (items.length > MAX_LINES) throw new ErrorHandler("Too many items in one order", 400);

  const merged = new Map<string, number>();
  for (const item of items) {
    const productId = String(item?.productId ?? "");
    const quantity = Number(item?.quantity);
    if (!mongoose.isValidObjectId(productId))
      throw new ErrorHandler("Your cart has an unknown product", 400);
    if (!Number.isInteger(quantity) || quantity < 1)
      throw new ErrorHandler("Every item needs a quantity of at least 1", 400);
    merged.set(productId, (merged.get(productId) ?? 0) + quantity);
  }
  for (const quantity of merged.values())
    if (quantity > MAX_QUANTITY)
      throw new ErrorHandler(`You can order at most ${MAX_QUANTITY} of one product`, 400);

  return [...merged].map(([productId, quantity]) => ({ productId, quantity }));
};

/**
 * Prices a cart from current database prices and checks stock.
 * Throws a 400/409 ErrorHandler the client can show as it is.
 */
export const priceCart = async (items: unknown, couponCode?: unknown): Promise<PricedOrder> => {
  const lines = normaliseLines(items);
  const products = await Product.find({ _id: { $in: lines.map((l) => l.productId) } });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = lines.map(({ productId, quantity }) => {
    const product = byId.get(productId);
    if (!product) throw new ErrorHandler("An item in your cart is no longer sold. Please remove it.", 409);
    if (product.stock < quantity)
      throw new ErrorHandler(
        product.stock === 0
          ? `${product.name} is out of stock. Please remove it from your cart.`
          : `Only ${product.stock} left of ${product.name}. Please lower the quantity.`,
        409
      );
    return { productId, name: product.name, photo: product.photo, price: product.price, quantity };
  });

  const subTotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingCharge = subTotal > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = Math.round(subTotal * TAX_RATE);

  let discount = 0;
  let coupon: string | undefined;
  if (typeof couponCode === "string" && couponCode.trim()) {
    const found = await findCoupon(couponCode);
    if (!found) throw new ErrorHandler("That coupon code isn't valid any more", 400);
    // A coupon can't make the goods free or negative
    discount = Math.min(found.amount, subTotal);
    coupon = found.code;
  }

  return {
    orderItems,
    subTotal,
    tax,
    shippingCharge,
    discount,
    total: subTotal + tax + shippingCharge - discount,
    coupon,
  };
};

/**
 * Takes the ordered quantities out of stock. Each update only succeeds if enough
 * stock is left, so two shoppers can't buy the last item twice. All or nothing.
 */
export const reserveStock = async (items: { productId: string; quantity: number; name: string }[]) => {
  const done: typeof items = [];
  for (const item of items) {
    const res = await Product.updateOne(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (res.modifiedCount !== 1) {
      await restoreStock(done);
      throw new ErrorHandler(`${item.name} just sold out. Please update your cart.`, 409);
    }
    done.push(item);
  }
};

/** Puts quantities back (cancelled order, or a failed checkout). */
export const restoreStock = async (items: { productId: unknown; quantity: number }[]) => {
  await Promise.all(
    items.map((i) => Product.updateOne({ _id: i.productId }, { $inc: { stock: i.quantity } }))
  );
};

/** Checks and tidies the delivery address. */
export const parseShippingInfo = (info: unknown): ShippingInfo => {
  const s = (info ?? {}) as Record<string, unknown>;
  const text = (key: string) => (typeof s[key] === "string" ? (s[key] as string).trim() : "");
  const shipping = {
    address: text("address"),
    city: text("city"),
    state: text("state"),
    country: text("country") || "India",
    pincode: Number(s.pincode),
  };
  if (!shipping.address || !shipping.city || !shipping.state)
    throw new ErrorHandler("Please enter your full delivery address", 400);
  if (!/^[1-9][0-9]{5}$/.test(String(s.pincode ?? "")))
    throw new ErrorHandler("Please enter a valid 6-digit PIN code", 400);
  return shipping;
};
