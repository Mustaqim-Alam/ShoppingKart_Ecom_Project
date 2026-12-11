import { NextFunction, Request, Response } from "express";

// Interface for the expected request body when creating a new user
// (_id, email and role are never read from the body)
export interface newUserRequestBody {
  name?: string;
  photo?: string;
  gender: string;
  dob: string;
}

// Interface for the expected request body when creating a new product
export interface newProductRequestBody {
  name?: string;
  description?: string;
  stock?: string;
  category?: string;
  price?: string;
}

// Type definition for controller functions
// A controller function takes a Request, Response, and NextFunction
// and returns a Promise that either resolves to void or a Response.
export type ControllerType = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void | Response<any, Record<string, any>>>;

// Search query parameters for filtering products
export type searchRequestQuery = {
  search?: string;
  category?: string;
  price?: string;
  sort?: string;
  page?: string;
};

// Base query structure for MongoDB filtering
export interface BaseQuery {
  name?: {
    $regex: string;
    $options: string;
  };
  price?: {
    $lte: number;
  };
  category?: string;
}

// Type for cache invalidation queries
export type InvalidateCacheProps = {
  product?: boolean;
  order?: boolean;
  admin?: boolean;
  review?: boolean;
  userId?: string;
  orderId?: string;
  productId?: string | string[];
};

// Placing an order: only products, quantities, coupon, address and payment.
// Prices and totals are always computed on the server.
export interface NewOrderRequestBody {
  items: { productId: string; quantity: number }[];
  coupon?: string;
  shippingInfo: unknown;
  paymentMethod: "cod" | "card";
  paymentIntentId?: string;
}

// Type for individual order item details
export type orderItemType = {
  name: string;
  address: string;
  pincode: number;
  state: string;
  country: string;
  productId: string;
};
