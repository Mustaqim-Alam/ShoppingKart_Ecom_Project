import mongoose, { Document, Types } from "mongoose";
import { myCache } from "../app.js";
import { Product } from "../Models/product.js";
import { InvalidateCacheProps } from "../Types/types.js";
import { Order } from "../Models/order.js";
// import { UploadApiResponse, v2 as cloudinary } from "cloudinary";

export const connectdb = (uri: string) => {
  mongoose
    .connect(uri, {
      dbName: "ECommerce_MERN",
    })
    .then((c) =>
      console.log(`DB connection established with ${c.connection.host}`)
    )
    .catch((err) => console.log(err));
};


// const getBase64 = (file: Express.Multer.File) =>
//   `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;

// export const uploadToCloudinary = async (files: Express.Multer.File[]) => {
//   const promises = files.map(async (file) => {
//     return new Promise<UploadApiResponse>((resolve, reject) => {
//       cloudinary.uploader.upload(getBase64(file), (error, result) => {
//         if (error) return reject(error);
//         resolve(result!);
//       });
//     });
//   });
// };
// Checking caches for user, product and admin
/**
 * Clears the cached lists a write affects. Only the keys named here exist:
 * latest-product, all-categories, category-summary, recent-reviews, all-admin-products, product-<id>,
 * all-orders, my-orders-<userId>, order-<orderId>, and the admin-* chart keys.
 */
export const invalidCache = async ({
  admin,
  product,
  order,
  orderId,
  userId,
  productId,
}: InvalidateCacheProps) => {
  const keys: string[] = [];

  if (product) {
    keys.push("latest-product", "all-categories", "category-summary", "recent-reviews", "all-admin-products");
    const ids = typeof productId === "string" ? [productId] : productId ?? [];
    ids.forEach((id) => keys.push(`product-${id}`));
  }

  if (order) {
    keys.push("all-orders");
    if (userId) keys.push(`my-orders-${userId}`);
    if (orderId) keys.push(`order-${orderId}`);
  }

  if (admin)
    keys.push("admin-stats", "admin-bar-charts", "admin-pie-charts", "admin-line-charts");

  myCache.del(keys);
};

/** Month-over-month change in percent: 120 vs 100 -> 20, 80 vs 100 -> -20. */
export const calculatePercentage = (thisMonth: number, lastMonth: number) => {
  if (lastMonth === 0) return thisMonth > 0 ? 100 : 0;
  const percent = ((thisMonth - lastMonth) / lastMonth) * 100;
  return Number(percent.toFixed(0));
};

export const getProductCategories = async ({
  productCategory,
  productCount,
}: {
  productCategory: string[];
  productCount: number;
}) => {
  const categoriesCount = await Promise.all(
    productCategory.map((category) => Product.countDocuments({ category }))
  );

  const categoryCount: Record<string, Number>[] = [];

  productCategory.forEach((category, i) => {
    categoryCount.push({
      [category]: Math.round((categoriesCount[i] / productCount) * 100),
    });
  });

  return categoryCount;
};

interface MyDocument extends Document {
  createdAt: Date;
  discount?: number;
  total?: number;
}
type FuncProps = {
  length: number;
  docArr: MyDocument[];
  today: Date;
  property?: "discount" | "total";
};

export const getChartData = ({
  length,
  docArr,
  today,
  property,
}: FuncProps) => {
  const data: number[] = new Array(length).fill(0);

  docArr.forEach((i) => {
    const creationDate = i.createdAt;
    const monthDiff = (today.getMonth() - creationDate.getMonth() + 12) % 12;

    if (monthDiff < length) {
      if (property) {
        data[length - monthDiff - 1] += property ? i[property]! || 0 : 1;
      } else {
        data[length - monthDiff - 1] += 1;
      }
    }
  });

  return data;
};
