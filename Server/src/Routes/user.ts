import express from "express";
import {
  deleteUserById,
  getAllUsers,
  getMe,
  getUserById,
  newUser,
  updateMe,
} from "../Controllers/user.js";
import { adminOnly, isAuthenticated, verifyToken } from "../Middlewares/auth.js";

const app = express.Router();

// Route - /api/v1/user/new (sign-up: needs a valid token, not a database user)
app.post("/new", verifyToken, newUser);

// Route - /api/v1/user/me (your own account; must come before /:id)
app.route("/me").get(verifyToken, getMe).put(isAuthenticated, updateMe);

// Route - /api/v1/user/all
app.get("/all", adminOnly, getAllUsers);

// Route - /api/v1/user/:id (owner or admin)
app
  .route("/:id")
  .get(isAuthenticated, getUserById)
  .delete(adminOnly, deleteUserById);

export default app;
