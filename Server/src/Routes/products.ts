import express from "express";
import {
  newProduct,
  getLatestProduct,
  getAllCategories,
  getCategorySummary,
  getAdminProducts,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
} from "../Controllers/product.js";
import { deleteReview, getProductReviews, getRecentReviews, upsertReview } from "../Controllers/review.js";
import { adminOnly, isAuthenticated } from "../Middlewares/auth.js";
import { singleUpload } from "../Middlewares/multer.js";

const app = express.Router();

app.post("/new", adminOnly, singleUpload, newProduct);
app.get("/latest", getLatestProduct);
app.get("/categories", getAllCategories);
app.get("/categories/summary", getCategorySummary);
app.get("/admin-products", adminOnly, getAdminProducts);
app.get("/all-products", getAllProducts);

// Reviews: anyone can read; signed-in shoppers write one per product
app.get("/reviews/recent", getRecentReviews);
app.delete("/review/:reviewId", isAuthenticated, deleteReview);
app.get("/:id/reviews", getProductReviews);
app.post("/:id/review", isAuthenticated, upsertReview);

app
  .route("/:id")
  .get(getSingleProduct)
  .put(adminOnly, singleUpload, updateProduct)
  .delete(adminOnly, deleteProduct);

export default app;
