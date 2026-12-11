import mongoose from "mongoose";

// One review per user per product. `verified` marks a review from someone
// who has received the product (a delivered order containing it).
const schema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    user: {
      type: String,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "Please choose a rating"],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, "A review can be at most 1000 characters"],
      default: "",
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

schema.index({ product: 1, user: 1 }, { unique: true });

export const Review = mongoose.model("Review", schema);
