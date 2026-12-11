import { useCallback } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../redux/reducer/cartReducer";
import { cartReducerInitialState } from "../types/reducerTypes";
import { Product } from "../types/types";

/** Adds `quantity` of a product to the cart, never past its stock. Returns true on success. */
export const useAddToCart = () => {
  const dispatch = useDispatch();
  const cartItems = useSelector(
    (state: { cartReducer: cartReducerInitialState }) => state.cartReducer.cartItems
  );

  return useCallback(
    (product: Product, quantity = 1) => {
      if (product.stock < 1) {
        toast.error("This item is out of stock");
        return false;
      }
      const inCart = cartItems.find((i) => i.productId === product._id)?.quantity ?? 0;
      if (inCart + quantity > product.stock) {
        toast.error(`Only ${product.stock} in stock, and ${inCart} already in your cart`);
        return false;
      }
      dispatch(
        addToCart({
          productId: product._id,
          name: product.name,
          photo: product.photo,
          price: product.price,
          stock: product.stock,
          quantity: inCart + quantity,
        })
      );
      toast.success(`${product.name} added to cart`);
      return true;
    },
    [cartItems, dispatch]
  );
};
