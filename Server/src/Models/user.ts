import mongoose from "mongoose";
import validator from "validator";

interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  photo: string;
  role: "admin" | "user";
  gender: "male" | "female" | "other";
  dob: Date;
  age: number;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: [true, "Please enter ID"],
    },
    name: {
      type: String,
      required: [true, "Please enter name"],
    },
    email: {
      type: String,
      required: [true, "Please enter email"],
      unique: true,
      trim: true,
      lowercase: true,
      validate: [validator.isEmail, "Please enter a valid email"],
    },
    // Google accounts have a photo; email/password accounts start without one
    photo: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["admin", "user"],
      required: [true, "Please enter role"],
      default: "user",
    },
    dob: {
      type: Date,
      required: [true, "Please enter DOB"],
    },
    gender: {
      type: String,
      required: [true, "Please enter gender"],
      enum: ["male", "female", "other"],
    },
  },
  {
    timestamps: true,
  }
);

schema.virtual("age").get(function () {
  if (!this.dob) return null;
  const today = new Date();
  const dob = this.dob;
  let age = today.getFullYear() - dob.getFullYear();

  if (
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())
  ) {
    age--;
  }
  return age;
});

export const User = mongoose.model<IUser>("User", schema);
