import mongoose from "mongoose";
import { isOwnerOrAdmin } from "../Middlewares/auth.js";
import { tryCatch } from "../Middlewares/error.js";
import { myCache } from "../app.js";
import { Order } from "../Models/order.js";
import { Product } from "../Models/product.js";
import { Review } from "../Models/review.js";
import { invalidCache } from "../Utils/features.js";
import ErrorHandler from "../Utils/utilityClass.js";

/** Recomputes a product's average rating and review count from its reviews. */
const refreshRating = async (productId: mongoose.Types.ObjectId | string) => {
  const id = new mongoose.Types.ObjectId(String(productId));
  const [stats] = await Review.aggregate<{ avg: number; count: number }>([
    { $match: { product: id } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Product.updateOne(
    { _id: id },
    { ratings: stats ? Math.round(stats.avg * 10) / 10 : 0, numOfReviews: stats?.count ?? 0 }
  );
  await invalidCache({ product: true, productId: String(id) });
};

// GET /api/v1/product/:id/reviews (public): newest first, with a 1-5 star breakdown
export const getProductReviews = tryCatch(async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return next(new ErrorHandler("Product not found", 404));

  // The list shows the latest 100; the breakdown counts every review
  const [reviews, counts] = await Promise.all([
    Review.find({ product: id }).sort({ createdAt: -1 }).limit(100).populate("user", "name photo"),
    Review.aggregate<{ _id: number; count: number }>([
      { $match: { product: new mongoose.Types.ObjectId(id) } },
      { $group: { _id: "$rating", count: { $sum: 1 } } },
    ]),
  ]);

  const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: counts.find((c) => c._id === stars)?.count ?? 0,
  }));

  return res.status(200).json({ success: true, reviews, breakdown });
});

// GET /api/v1/product/reviews/recent (public): the latest 4-5 star reviews that have a comment
export const getRecentReviews = tryCatch(async (req, res) => {
  let reviews;

  if (myCache.has("recent-reviews")) {
    reviews = JSON.parse(myCache.get("recent-reviews") as string);
  } else {
    reviews = await Review.find({ rating: { $gte: 4 }, comment: { $ne: "" } })
      .sort({ createdAt: -1 })
      .limit(6)
      .populate("user", "name photo")
      .populate("product", "name photo");
    // Deleted products drop out; the 10-minute expiry also picks up renamed or deleted users
    reviews = reviews.filter((r) => r.product);
    myCache.set("recent-reviews", JSON.stringify(reviews), 600);
  }

  return res.status(200).json({ success: true, reviews });
});

// POST /api/v1/product/:id/review (signed in): create or update your review
export const upsertReview = tryCatch(async (req, res, next) => {
  const { id } = req.params;
  const user = req.user!._id;
  const rating = Number(req.body.rating);
  const comment = typeof req.body.comment === "string" ? req.body.comment.trim() : "";

  if (!mongoose.isValidObjectId(id) || !(await Product.exists({ _id: id })))
    return next(new ErrorHandler("Product not found", 404));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return next(new ErrorHandler("Please choose a rating from 1 to 5 stars", 400));
  if (comment.length > 1000)
    return next(new ErrorHandler("A review can be at most 1000 characters", 400));

  // Verified buyer: a delivered order of theirs contains this product
  const verified = !!(await Order.exists({
    user,
    status: "Delivered",
    "orderItems.productId": id,
  }));

  const existing = await Review.findOne({ product: id, user });
  await Review.findOneAndUpdate(
    { product: id, user },
    { rating, comment, verified },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await refreshRating(id);

  return res.status(existing ? 200 : 201).json({
    success: true,
    message: existing ? "Your review was updated" : "Thanks for your review!",
  });
});

// DELETE /api/v1/product/review/:reviewId (author or admin)
export const deleteReview = tryCatch(async (req, res, next) => {
  const { reviewId } = req.params;
  const review = mongoose.isValidObjectId(reviewId) ? await Review.findById(reviewId) : null;
  if (!review) return next(new ErrorHandler("Review not found", 404));
  if (!isOwnerOrAdmin(req, review.user))
    return next(new ErrorHandler("You can only delete your own review", 403));

  await review.deleteOne();
  await refreshRating(String(review.product));

  return res.status(200).json({ success: true, message: "Review deleted" });
});
