import { createApi } from "@reduxjs/toolkit/query/react";
import { CheckoutCart } from "../../types/apiTypes";
import { shippingInfo } from "../../types/types";
import { authBaseQuery } from "./baseQuery";

export const paymentAPI = createApi({
  reducerPath: "paymentAPI",
  baseQuery: authBaseQuery("payment/"),
  endpoints: (builder) => ({
    // Starts a Stripe card payment for the cart; the server sets the amount
    createPayment: builder.mutation<
      { success: boolean; clientSecret: string; total: number },
      CheckoutCart & { shippingInfo: shippingInfo }
    >({
      query: (body) => ({ url: "create", method: "POST", body }),
    }),
  }),
});

export const { useCreatePaymentMutation } = paymentAPI;
