import express from "express";
import {
  allOrders,
  cancelOrder,
  deleteOrder,
  getSingleOrder,
  myOrders,
  newOrder,
  proccessOrders,
  quoteOrder,
} from "../Controllers/order.js";
import { adminOnly, isAuthenticated } from "../Middlewares/auth.js";

const app = express.Router();

// Route - /api/v1/order/quote (server-computed totals for the checkout page)
app.post("/quote", isAuthenticated, quoteOrder);
// Route - /api/v1/order/new
app.post("/new", isAuthenticated, newOrder);
// Route - /api/v1/order/my (orders of the signed-in user)
app.get("/my", isAuthenticated, myOrders);
// Route - /api/v1/order/allOrders
app.get("/allOrders", adminOnly, allOrders);
// Route - /api/v1/order/:id/cancel (owner or admin, before it ships)
app.put("/:id/cancel", isAuthenticated, cancelOrder);
// Route - /api/v1/order/:id (get: owner or admin)
app
  .route("/:id")
  .get(isAuthenticated, getSingleOrder)
  .put(adminOnly, proccessOrders)
  .delete(adminOnly, deleteOrder);

export default app;
