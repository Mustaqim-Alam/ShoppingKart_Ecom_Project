import { NextFunction, Request, Response } from "express";
import { User } from "../Models/user.js";
import { verifyIdToken } from "../Utils/firebase.js";
import ErrorHandler from "../Utils/utilityClass.js";
import { tryCatch } from "./error.js";

// Checks the `Authorization: Bearer <Firebase ID token>` header and puts the
// decoded token on req.firebaseUser. Does not require a database user, so it
// can be used for sign-up.
export const verifyToken = tryCatch(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer "))
    return next(new ErrorHandler("Please login first", 401));

  const token = header.slice("Bearer ".length).trim();
  try {
    req.firebaseUser = await verifyIdToken(token);
  } catch {
    return next(new ErrorHandler("Invalid or expired login, please login again", 401));
  }
  next();
});

// Loads the signed-in user from the database into req.user.
const loadUser = tryCatch(async (req, res, next) => {
  const user = await User.findById(req.firebaseUser!.uid).select("_id role");
  if (!user) return next(new ErrorHandler("User not found, please sign up", 401));

  req.user = { _id: String(user._id), role: user.role };
  next();
});

const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== "admin")
    return next(new ErrorHandler("Only admin can access this page", 403));
  next();
};

// Signed-in user that exists in the database
export const isAuthenticated = [verifyToken, loadUser];

// Signed-in user whose role in the database is admin
export const adminOnly = [verifyToken, loadUser, requireAdmin];

// True if the signed-in user owns the resource or is an admin
export const isOwnerOrAdmin = (req: Request, ownerId: unknown) =>
  req.user?.role === "admin" || String(ownerId) === req.user?._id;
