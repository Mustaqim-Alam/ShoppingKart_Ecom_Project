import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "./baseQuery";
import {
  AllOrdersResponse,
  CheckoutCart,
  MessageResponse,
  newOrderRequest,
  orderDetailsResponse,
  orderUpdateRequest,
  QuoteResponse,
} from "../../types/apiTypes";

export const orderApi = createApi({
  reducerPath: "orderApi",
  baseQuery: authBaseQuery("order/"),
  tagTypes: ["orders"],
  endpoints: (builder) => ({
    // Server-computed totals for the checkout page (also checks stock and the coupon)
    quote: builder.query<QuoteResponse, CheckoutCart>({
      query: (body) => ({ url: "quote", method: "POST", body }),
    }),
    newOrder: builder.mutation<MessageResponse & { orderId: string }, newOrderRequest>({
      query: (order) => ({
        url: "new",
        method: "POST",
        body: order,
      }),
      invalidatesTags: ["orders"],
    }),
    updateOrder: builder.mutation<MessageResponse, orderUpdateRequest>({
      query: ({ orderId }) => ({
        url: orderId,
        method: "PUT",
      }),
      invalidatesTags: ["orders"],
    }),
    cancelOrder: builder.mutation<MessageResponse, string>({
      query: (id) => ({ url: `${id}/cancel`, method: "PUT" }),
      invalidatesTags: ["orders"],
    }),
    deleteOrder: builder.mutation<MessageResponse, orderUpdateRequest>({
      query: ({ orderId }) => ({
        url: orderId,
        method: "DELETE",
      }),
      invalidatesTags: ["orders"],
    }),
    myOrder: builder.query< AllOrdersResponse,string>({
      query: () => "my",
      providesTags: ["orders"],
    }),
    allOrder: builder.query<AllOrdersResponse, string>({
      query: () => "allOrders",
      providesTags: ["orders"],
    }),
    orderDetails: builder.query<orderDetailsResponse, string>({
      query: (id) => id,
      providesTags: ["orders"],
    }),
  }),
});

export const {
  useQuoteQuery,
  useCancelOrderMutation,
  useNewOrderMutation,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useMyOrderQuery,
  useAllOrderQuery,
  useOrderDetailsQuery,
} = orderApi;
