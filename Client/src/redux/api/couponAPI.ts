import { createApi } from "@reduxjs/toolkit/query/react";
import { MessageResponse } from "../../types/apiTypes";
import { authBaseQuery } from "./baseQuery";

export type Coupon = { _id: string; code: string; amount: number };

export const couponAPI = createApi({
  reducerPath: "couponAPI",
  baseQuery: authBaseQuery("payment/coupon/"),
  tagTypes: ["coupons"],
  endpoints: (builder) => ({
    allCoupons: builder.query<{ coupons: Coupon[] }, void>({
      query: () => "all",
      providesTags: ["coupons"],
    }),
    newCoupon: builder.mutation<MessageResponse, { coupon: string; amount: number }>({
      query: (body) => ({ url: "new", method: "POST", body }),
      invalidatesTags: ["coupons"],
    }),
    deleteCoupon: builder.mutation<MessageResponse, string>({
      query: (id) => ({ url: `delete/${id}`, method: "DELETE" }),
      invalidatesTags: ["coupons"],
    }),
  }),
});

export const { useAllCouponsQuery, useNewCouponMutation, useDeleteCouponMutation } = couponAPI;
