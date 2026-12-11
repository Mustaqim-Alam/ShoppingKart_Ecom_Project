import { NextFunction, Request, Response } from "express";
import { User } from "../Models/user.js";
import { newUserRequestBody } from "../Types/types.js";
import { tryCatch } from "../Middlewares/error.js";
import ErrorHandler from "../Utils/utilityClass.js";
import { isOwnerOrAdmin } from "../Middlewares/auth.js";
import { invalidCache } from "../Utils/features.js";

export const newUser = tryCatch(
  async (
    req: Request<{}, {}, newUserRequestBody>,
    res: Response,
    next: NextFunction
  ) => {
    // Identity comes from the verified Firebase token, never from the body
    const { uid: _id, email, name: tokenName, picture } = req.firebaseUser!;
    const { name = tokenName, photo = picture, dob, gender } = req.body;

    //Finding user by id in database
    let user = await User.findById(_id);

    //Condition if user exists
    if (user) {
      return res.status(200).json({
        success: true,
        message: `User ${user.name} exists please login!`,
      });
    }

    if (!email || !name?.trim() || !dob || !gender)
      return next(new ErrorHandler("Please add your name, gender and date of birth", 400));
    if (!["male", "female", "other"].includes(gender))
      return next(new ErrorHandler("Please choose a valid gender", 400));

    // New users are always created with the "user" role
    user = await User.create({
      _id,
      name: name.trim(),
      email,
      dob: new Date(dob),
      photo: photo ?? "",
      gender,
      role: "user",
    });
    invalidCache({ admin: true });

    // Send a successful response with a welcome message
    return res.status(201).json({
      success: true,
      message: `Welcome ${user.name}`,
    });
  }
);

// Get all users function
export const getAllUsers = tryCatch(async (req, res, next) => {
  const users = await User.find({});

  return res.status(201).json({
    success: true,
    users,
  });
});

//Get user by id
export const getUserById = tryCatch(async (req, res, next) => {
  const id = req.params.id;
  if (!isOwnerOrAdmin(req, id))
    return next(new ErrorHandler("You can only view your own account", 403));

  const user = await User.findById(id);

  if (!user) return next(new ErrorHandler("User not found!", 404));
  return res.status(200).json({
    success: true,
    user,
  });
});

// Delete user by id
export const deleteUserById = tryCatch(async (req, res, next) => {
  const id = req.params.id;
  if (id === req.user!._id)
    return next(new ErrorHandler("You can't delete your own account", 400));

  const user = await User.findById(id);

  if (!user) return next(new ErrorHandler("Invalid Id", 400));

  await user.deleteOne();
  invalidCache({ admin: true });

  return res.status(200).json({
    success: true,
    message: "User deleted successfully",
  });
});

// The signed-in user's own account. 404 means signed in with Firebase but the
// profile (gender, date of birth) hasn't been completed yet.
export const getMe = tryCatch(async (req, res, next) => {
  const user = await User.findById(req.firebaseUser!.uid);
  if (!user) return next(new ErrorHandler("Please complete your profile", 404));
  return res.status(200).json({ success: true, user });
});

// Update your own name, gender and date of birth
export const updateMe = tryCatch(
  async (req: Request<{}, {}, Partial<newUserRequestBody>>, res, next) => {
    const { name, gender, dob } = req.body;
    const update: Record<string, unknown> = {};

    if (name !== undefined) {
      if (!name.trim()) return next(new ErrorHandler("Name can't be empty", 400));
      update.name = name.trim().slice(0, 80);
    }
    if (gender !== undefined) {
      if (!["male", "female", "other"].includes(gender))
        return next(new ErrorHandler("Please choose a valid gender", 400));
      update.gender = gender;
    }
    if (dob !== undefined) {
      const date = new Date(dob);
      if (Number.isNaN(date.getTime()) || date > new Date())
        return next(new ErrorHandler("Please enter a valid date of birth", 400));
      update.dob = date;
    }

    const user = await User.findByIdAndUpdate(req.user!._id, update, {
      new: true,
      runValidators: true,
    });
    if (!user) return next(new ErrorHandler("User not found", 404));

    // Gender and age feed the admin dashboard
    invalidCache({ admin: true });
    return res.status(200).json({ success: true, message: "Profile updated", user });
  }
);
