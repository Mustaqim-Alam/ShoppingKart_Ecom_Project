import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { cartReducerInitialState } from "../../types/reducerTypes";
import { cartItem, shippingInfo } from "../../types/types";
import { FREE_SHIPPING_THRESHOLD } from "../../lib/utils";

export const emptyCart: cartReducerInitialState = {
  loading: false,
  cartItems: [],
  subTotal: 0,
  tax: 0,
  shippingCharge: 0,
  total: 0,
  discount: 0,
  coupon: "",
  shippingInfo: {
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
  },
};

const CART_KEY = "shoppingkart-cart";

/** The cart survives reloads: items, coupon and address are kept in localStorage. */
const loadCart = (): cartReducerInitialState => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "null");
    if (!saved || !Array.isArray(saved.cartItems)) return emptyCart;
    return {
      ...emptyCart,
      cartItems: saved.cartItems.filter(
        (i: cartItem) => i && typeof i.productId === "string" && i.quantity > 0 && i.price >= 0
      ),
      coupon: typeof saved.coupon === "string" ? saved.coupon : "",
      discount: Number(saved.discount) || 0,
      shippingInfo: { ...emptyCart.shippingInfo, ...saved.shippingInfo },
    };
  } catch {
    return emptyCart;
  }
};

export const saveCart = ({ cartItems, coupon, discount, shippingInfo }: cartReducerInitialState) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify({ cartItems, coupon, discount, shippingInfo }));
  } catch {
    // Storage full or blocked (private mode): the cart just won't survive a reload
  }
};

export const cartReducer = createSlice({
  name: "cartReducer",
  initialState: loadCart,
  reducers: {
    addToCart: (state, action: PayloadAction<cartItem>) => {
      state.loading = true;

      const index = state.cartItems.findIndex(
        (i) => i.productId === action.payload.productId
      );

      if (index !== -1) state.cartItems[index] = action.payload;
      else state.cartItems.push(action.payload);
      state.loading = false;
    },

    removeCartItem: (state, action: PayloadAction<string>) => {
      state.loading = true;
      state.cartItems = state.cartItems.filter(
        (i) => i.productId !== action.payload
      );
      state.loading = false;
    },

    calculatePrice: (state) => {
      const subTotal = state.cartItems.reduce(
        (total, item) => total + item.quantity * item.price,
        0
      );

      state.subTotal = subTotal;
      state.shippingCharge =
        state.subTotal > FREE_SHIPPING_THRESHOLD || state.subTotal === 0 ? 0 : 200;
      state.tax = Math.round(state.subTotal * 0.18);
      state.total =
        state.subTotal + state.tax + state.shippingCharge - state.discount;
    },

    discountApplied: (state, action: PayloadAction<{ amount: number; code: string }>) => {
      state.discount = action.payload.amount;
      state.coupon = action.payload.code;
    },

    /** After an order is placed: empty the cart but keep the address for next time. */
    resetCart: (state) => ({ ...emptyCart, shippingInfo: state.shippingInfo }),

    saveShippingInfo: (state, action: PayloadAction<shippingInfo>) => {
      state.shippingInfo = action.payload;
    },
  },
});

export const {
  addToCart,
  removeCartItem,
  calculatePrice,
  discountApplied,
  saveShippingInfo,
  resetCart,
} =
  cartReducer.actions;
