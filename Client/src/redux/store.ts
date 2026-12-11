import { configureStore } from "@reduxjs/toolkit";
import { couponAPI } from "./api/couponAPI";
import { dashboardAPI } from "./api/dashboardAPI";
import { orderApi } from "./api/orderAPI";
import { productAPI } from "./api/productAPI";
import { userAPI } from "./api/userAPI";
import { paymentAPI } from "./api/paymentAPI";
import { cartReducer, saveCart } from "./reducer/cartReducer";
import { userReducer } from "./reducer/userReducer";

export const server = import.meta.env.VITE_SERVER;

export const store = configureStore({
  reducer: {
    [userAPI.reducerPath]: userAPI.reducer,
    [productAPI.reducerPath]: productAPI.reducer,
    [orderApi.reducerPath]: orderApi.reducer,
    [dashboardAPI.reducerPath]: dashboardAPI.reducer,
    [couponAPI.reducerPath]: couponAPI.reducer,
    [paymentAPI.reducerPath]: paymentAPI.reducer,
    [userReducer.name]: userReducer.reducer,
    [cartReducer.name]: cartReducer.reducer,
  },
  middleware: (mid) =>
    mid().concat(
      userAPI.middleware,
      productAPI.middleware,
      orderApi.middleware,
      dashboardAPI.middleware,
      couponAPI.middleware,
      paymentAPI.middleware
    ),
});

// Keep the cart in localStorage whenever it changes
let lastCart = store.getState().cartReducer;
store.subscribe(() => {
  const cart = store.getState().cartReducer;
  if (cart !== lastCart) {
    lastCart = cart;
    saveCart(cart);
  }
});
