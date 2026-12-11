export type User = {
  name: string;
  email: string;
  dob: string;
  gender: string;
  photo: string;
  role: string;
  _id: string;
  createdAt?: string;
};
export type Product = {
  name: string;
  category: string;
  photo: string;
  /** All photos, main one first (older products may only have `photo`) */
  photos?: string[];
  description?: string;
  /** Average rating 0-5 (0 when there are no reviews) */
  ratings?: number;
  numOfReviews?: number;
  _id: string;
  stock: number;
  price: number;
};

export type Review = {
  _id: string;
  product: string;
  /** null if the account was deleted */
  user: { _id: string; name: string; photo?: string } | null;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
};
export type shippingInfo = {
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
};
export type cartItem = {
  name: string;
  productId: string;
  photo: string;
  quantity: number;
  price: number;
  stock: number;
};
export type orderItem = Omit<cartItem, "stock"> & { _id: string };

export type order = {
  orderItems: orderItem[];
  shippingInfo: shippingInfo;
  subTotal: number;
  tax: number;
  shippingCharge: number;
  total: number;
  discount: number;
  status: string;
  paymentMethod?: "cod" | "card";
  paymentStatus?: "pending" | "paid" | "refunded";
  coupon?: string;
  cancelledAt?: string;
  _id: string;
  createdAt?: string;
  user: {
    _id: string;
    name: string;
  };
};
