import { Product, Review, User, order, shippingInfo } from "./types";

export type MessageResponse = {
  success: boolean;
  message: string;
};
export type userResponse = {
  success: boolean;
  user: User;
};

export type AllproductResponse = {
  success: boolean;
  products: Product[];
};
export type adminProductResponse = {
  success: boolean;
  adminProducts: Product[];
};
export type CategoriesResponse = {
  success: boolean;
  categories: string[];
};
export type SearchProductResponse = {
  success: boolean;
  products: Product[];
  totalPages: number;
};
export type SearchProductRequest = {
  price: number;
  page: number;
  category: string;
  search: string;
  sort: string;
};

export type CustomError = {
  status: number;
  data: {
    message: string;
    success: boolean;
  };
};

export type ProductResponse = {
  success: boolean;
  product: Product;
};
export type CategorySummaryResponse = {
  success: boolean;
  categories: { category: string; count: number; photo: string }[];
};
/** A recent review with the product it is about (null if the product was deleted). */
export type RecentReview = Omit<Review, "product"> & {
  product: { _id: string; name: string; photo: string } | null;
};
export type RecentReviewsResponse = {
  success: boolean;
  reviews: RecentReview[];
};
export type ReviewsResponse = {
  success: boolean;
  reviews: Review[];
  breakdown: { stars: number; count: number }[];
};
export type newProductRequest = {
  formData: FormData;
};
export type updateProductRequest = {
  productId: string;
  formData: FormData;
};
export type deleteProductRequest = {
  productId: string;
};

// Sign-up details; the server takes uid, email and role from the token
export type signUpRequest = {
  name: string;
  photo?: string;
  gender: string;
  dob: string;
};

/** What the client sends to price or place an order: never prices or totals. */
export type CheckoutCart = {
  items: { productId: string; quantity: number }[];
  coupon?: string;
};

export type newOrderRequest = CheckoutCart & {
  shippingInfo: shippingInfo;
  paymentMethod: "cod" | "card";
  paymentIntentId?: string;
};

/** The server's price for a cart (POST /order/quote). */
export type QuoteResponse = {
  success: boolean;
  orderItems: { productId: string; name: string; photo: string; price: number; quantity: number }[];
  subTotal: number;
  tax: number;
  shippingCharge: number;
  discount: number;
  total: number;
  coupon?: string;
};

export type AllOrdersResponse = {
  success: boolean;
  orders: order[];
};
export type orderDetailsResponse = {
  success: boolean;
  order: order;
};
export type orderUpdateRequest = {
  orderId: string;
};
