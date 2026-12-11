import { NextFunction, Request, Response } from "express";
import { rm } from "fs/promises";
import mongoose from "mongoose";
import { myCache } from "../app.js";
import { tryCatch } from "../Middlewares/error.js";
import { Product } from "../Models/product.js";
import { Review } from "../Models/review.js";
import { BaseQuery, newProductRequestBody, searchRequestQuery } from "../Types/types.js";
import { invalidCache } from "../Utils/features.js";
import ErrorHandler from "../Utils/utilityClass.js";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Uploaded file paths with forward slashes, so they work as URLs on every OS. */
const uploadedPaths = (req: Request) =>
  ((req.files as Express.Multer.File[] | undefined) ?? []).map((f) => f.path.replace(/\\/g, "/"));

/** Deletes photo files that no product uses any more. */
const removeUnusedPhotos = async (paths: string[]) => {
  for (const path of new Set(paths)) {
    if (!path.startsWith("uploads/")) continue;
    const stillUsed = await Product.exists({ $or: [{ photo: path }, { photos: path }] });
    if (!stillUsed) await rm(path, { force: true }).catch(() => undefined);
  }
};

/** A whole number >= 0 from a form field, or null if it isn't one. */
const toCount = (value: unknown) => {
  const n = Number(value);
  return value !== undefined && value !== "" && Number.isInteger(n) && n >= 0 ? n : null;
};

// @route GET /api/v1/product/latest
export const getLatestProduct = tryCatch(async (req, res) => {
  let products = [];

  if (myCache.has("latest-product")) {
    products = JSON.parse(myCache.get("latest-product") as string);
  } else {
    products = await Product.find({}).sort({ createdAt: -1 }).limit(10);
    myCache.set("latest-product", JSON.stringify(products));
  }

  return res.status(200).json({ success: true, products });
});

// @route GET /api/v1/product/categories/summary
// Each category with its product count and a photo (its best-rated product), most products first
export const getCategorySummary = tryCatch(async (req, res) => {
  let categories;

  if (myCache.has("category-summary")) {
    categories = JSON.parse(myCache.get("category-summary") as string);
  } else {
    const rows = await Product.aggregate<{ _id: string; count: number; photo: string }>([
      { $sort: { ratings: -1, numOfReviews: -1, createdAt: -1 } },
      { $group: { _id: "$category", count: { $sum: 1 }, photo: { $first: "$photo" } } },
      { $sort: { count: -1, _id: 1 } },
    ]);
    categories = rows.map(({ _id, count, photo }) => ({ category: _id, count, photo }));
    myCache.set("category-summary", JSON.stringify(categories));
  }

  return res.status(200).json({ success: true, categories });
});

// @route GET /api/v1/product/categories
export const getAllCategories = tryCatch(async (req, res) => {
  let categories;

  if (myCache.has("all-categories")) {
    categories = JSON.parse(myCache.get("all-categories") as string);
  } else {
    categories = await Product.distinct("category");
    myCache.set("all-categories", JSON.stringify(categories));
  }

  return res.status(200).json({ success: true, categories });
});

// @route GET /api/v1/product/admin-products
export const getAdminProducts = tryCatch(async (req, res) => {
  let adminProducts;
  if (myCache.has("all-admin-products")) {
    adminProducts = JSON.parse(myCache.get("all-admin-products") as string);
  } else {
    adminProducts = await Product.find({}).sort({ createdAt: -1 });
    myCache.set("all-admin-products", JSON.stringify(adminProducts));
  }
  return res.status(200).json({ success: true, adminProducts });
});

// @route GET /api/v1/product/:id
export const getSingleProduct = tryCatch(async (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) return next(new ErrorHandler("Product not found!", 404));

  const key = `product-${id}`;
  let product;
  if (myCache.has(key)) {
    product = JSON.parse(myCache.get(key) as string);
  } else {
    product = await Product.findById(id);
    if (!product) return next(new ErrorHandler("Product not found!", 404));
    myCache.set(key, JSON.stringify(product));
  }

  return res.status(200).json({ success: true, product });
});

// @route POST /api/v1/product/new (multipart: up to 5 "photo" files; the first is the main photo)
export const newProduct = tryCatch(
  async (req: Request<{}, {}, newProductRequestBody>, res: Response, next: NextFunction) => {
    const photos = uploadedPaths(req);
    const { name, category, description } = req.body;
    const price = toCount(req.body.price);
    const stock = toCount(req.body.stock);

    const fail = async (message: string) => {
      // Don't keep files for a product that wasn't created
      await Promise.all(photos.map((p) => rm(p, { force: true }).catch(() => undefined)));
      return next(new ErrorHandler(message, 400));
    };

    if (photos.length === 0) return fail("Please add at least one photo");
    if (!name?.trim() || !category?.trim()) return fail("Please add a name and a category");
    if (price === null || price === 0) return fail("Please enter a price in whole rupees");
    if (stock === null) return fail("Please enter the stock as a whole number");

    const product = await Product.create({
      name: name.trim(),
      description: description?.trim() ?? "",
      price,
      stock,
      photo: photos[0],
      photos,
      category: category.trim().toLowerCase(),
    });

    await invalidCache({ product: true, admin: true });

    return res.status(201).json({
      success: true,
      message: `${product.name} was added to the store`,
    });
  }
);

// @route PUT /api/v1/product/:id (new photos, if any, replace all the old ones)
export const updateProduct = tryCatch(async (req, res, next) => {
  const { id } = req.params;
  const photos = uploadedPaths(req);
  const { name, category, description } = req.body as newProductRequestBody;

  const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;
  if (!product) {
    await Promise.all(photos.map((p) => rm(p, { force: true }).catch(() => undefined)));
    return next(new ErrorHandler("Product not found!", 404));
  }

  // 0 is a valid stock (sold out), so check for "given" rather than truthy
  if (req.body.price !== undefined && req.body.price !== "") {
    const price = toCount(req.body.price);
    if (!price) return next(new ErrorHandler("Please enter a price in whole rupees", 400));
    product.price = price;
  }
  if (req.body.stock !== undefined && req.body.stock !== "") {
    const stock = toCount(req.body.stock);
    if (stock === null) return next(new ErrorHandler("Please enter the stock as a whole number", 400));
    product.stock = stock;
  }
  if (name?.trim()) product.name = name.trim();
  if (category?.trim()) product.category = category.trim().toLowerCase();
  if (description !== undefined) product.description = description.trim();

  const oldPhotos = [product.photo, ...(product.photos ?? [])];
  if (photos.length > 0) {
    product.photo = photos[0];
    product.photos = photos;
  }

  await product.save();
  if (photos.length > 0) await removeUnusedPhotos(oldPhotos);

  await invalidCache({ product: true, productId: String(product._id), admin: true });

  return res.status(200).json({
    success: true,
    message: `${product.name} was updated`,
  });
});

// @route DELETE /api/v1/product/:id
export const deleteProduct = tryCatch(async (req, res, next) => {
  const product = mongoose.isValidObjectId(req.params.id) ? await Product.findById(req.params.id) : null;
  if (!product) return next(new ErrorHandler("Product not found!", 404));

  await product.deleteOne();
  await Review.deleteMany({ product: product._id });
  await removeUnusedPhotos([product.photo, ...(product.photos ?? [])]);

  await invalidCache({ product: true, productId: String(product._id), admin: true });

  return res.status(200).json({
    success: true,
    message: `${product.name} was deleted`,
  });
});

// @route GET /api/v1/product/all-products?search=&category=&price=&sort=&page=
export const getAllProducts = tryCatch(
  async (req: Request<{}, {}, {}, searchRequestQuery>, res) => {
    const { search, category, price, sort } = req.query;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Number(process.env.PRODUCT_PER_PAGE) || 8;
    const skip = (page - 1) * limit;

    const basequery: BaseQuery = {};
    // Escaped: the search text is matched literally, not run as a regular expression
    if (typeof search === "string" && search.trim())
      basequery.name = { $regex: escapeRegex(search.trim().slice(0, 100)), $options: "i" };
    if (typeof category === "string" && category) basequery.category = category;
    if (price && Number(price) > 0) basequery.price = { $lte: Number(price) };

    const order: Record<string, 1 | -1> =
      sort === "asc" ? { price: 1 }
        : sort === "dsc" || sort === "desc" ? { price: -1 }
          : sort === "rating" ? { ratings: -1, numOfReviews: -1 }
            : { createdAt: -1 };

    const [products, total] = await Promise.all([
      Product.find(basequery).sort(order).skip(skip).limit(limit),
      Product.countDocuments(basequery),
    ]);

    return res.status(200).json({ success: true, products, totalPages: Math.ceil(total / limit) });
  }
);
