import mongoose from "mongoose";

interface IProduct extends Document {
  name: string;
  description: string;
  /** Main photo (also photos[0]); kept for older code and orders */
  photo: string;
  photos: string[];
  /** Average review rating, 0 when there are no reviews */
  ratings: number;
  numOfReviews: number;
  price: number;
  stock: number;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please enter product name"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [3000, "Description can be at most 3000 characters"],
    },
    photo: {
      type: String,
      required: [true, "Please enter product photo"],
    },
    photos: {
      type: [String],
      default: [],
    },
    ratings: {
      type: Number,
      default: 0,
    },
    numOfReviews: {
      type: Number,
      default: 0,
    },
    price: {
      type: Number,
      required: [true, "Please enter product price"],
    },
    stock: {
      type: Number,
      required: [true, "Please enter stock details"],
    },
    category: {
      type: String,
      required: [true, "Please enter product category"],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Product = mongoose.model<IProduct>("Product", schema);
