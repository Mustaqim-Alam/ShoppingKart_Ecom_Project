import express from "express";
import {
  allCoupon,
  applyDiscount,
  createPaymentIntent,
  deleteCoupon,
  newCoupon,
} from "../Controllers/payment.js";
import { adminOnly, isAuthenticated } from "../Middlewares/auth.js";

const app = express.Router();

// api/v1/payment/create
app.post("/create", isAuthenticated, createPaymentIntent);

// api/v1/payment/coupon/new
app.post("/coupon/new", adminOnly, newCoupon);
// api/v1/payment/coupon/all
app.get("/coupon/all", adminOnly, allCoupon);
// api/v1/payment/coupon/delete/:id
app.delete("/coupon/delete/:id", adminOnly, deleteCoupon);
// api/v1/payment/discount (public: the cart checks a coupon before login)
app.get("/discount", applyDiscount);

export default app;
