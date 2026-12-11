import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { LuArrowRight, LuCheckCircle2, LuXCircle, LuShoppingCart } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import CartItem from "../components/CartItem";
import OrderSummary from "../components/OrderSummary";
import { ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/Feedback";
import { Input } from "../components/ui/Form";
import { usePageTitle } from "../hooks";
import { formatPrice } from "../lib/utils";
import {
  addToCart,
  calculatePrice,
  discountApplied,
  removeCartItem,
} from "../redux/reducer/cartReducer";
import { server } from "../redux/store";
import { cartReducerInitialState } from "../types/reducerTypes";
import { cartItem } from "../types/types";

type CouponState = "idle" | "checking" | "valid" | "invalid";

const Cart = () => {
  usePageTitle("Cart");
  const dispatch = useDispatch();
  const { cartItems, discount, coupon } = useSelector(
    (state: { cartReducer: cartReducerInitialState }) => state.cartReducer
  );

  // Starts with the coupon saved from an earlier visit; it's re-checked below
  const [couponCode, setCouponCode] = useState(coupon);
  const [couponState, setCouponState] = useState<CouponState>("idle");

  const increment = (item: cartItem) => {
    if (item.quantity >= item.stock) return toast.error(`Only ${item.stock} in stock`);
    dispatch(addToCart({ ...item, quantity: item.quantity + 1 }));
  };
  const decrement = (item: cartItem) => {
    if (item.quantity <= 1) return;
    dispatch(addToCart({ ...item, quantity: item.quantity - 1 }));
  };
  const remove = (productId: string) => {
    dispatch(removeCartItem(productId));
    toast.success("Removed from cart");
  };

  useEffect(() => {
    dispatch(calculatePrice());
  }, [cartItems, discount, dispatch]);

  // Check the coupon once typing pauses.
  useEffect(() => {
    const code = couponCode.trim();
    if (!code) {
      setCouponState("idle");
      dispatch(discountApplied({ amount: 0, code: "" }));
      return;
    }
    setCouponState("checking");
    const controller = new AbortController();
    const timer = setTimeout(() => {
      axios
        .get(`${server}/api/v1/payment/discount`, {
          params: { coupon: code },
          signal: controller.signal,
        })
        .then((res) => {
          dispatch(discountApplied({ amount: res.data.discount, code: res.data.code ?? code }));
          setCouponState("valid");
        })
        .catch((err) => {
          if (axios.isCancel(err)) return;
          dispatch(discountApplied({ amount: 0, code: "" }));
          setCouponState("invalid");
        });
    }, 600);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [couponCode, dispatch]);

  if (cartItems.length === 0)
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<LuShoppingCart />}
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Find something you love."
          action={<ButtonLink to="/search">Start shopping</ButtonLink>}
        />
      </div>
    );

  const itemCount = cartItems.reduce((n, i) => n + i.quantity, 0);

  return (
    <div className="container-page py-8 lg:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Shopping cart</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {itemCount} item{itemCount === 1 ? "" : "s"}
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
        <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {cartItems.map((item) => (
            <CartItem
              key={item.productId}
              cartItem={item}
              onIncrement={increment}
              onDecrement={decrement}
              onRemove={remove}
            />
          ))}
        </ul>

        <div className="lg:sticky lg:top-24">
          <OrderSummary>
            <div>
              <label htmlFor="coupon" className="text-sm font-medium">
                Coupon code
              </label>
              <Input
                id="coupon"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter a code"
                autoComplete="off"
                className="mt-1.5 uppercase"
                aria-describedby="coupon-status"
              />
              <p id="coupon-status" className="mt-1.5 min-h-5 text-xs" aria-live="polite">
                {couponState === "checking" && <span className="text-zinc-500">Checking…</span>}
                {couponState === "valid" && (
                  <span className="inline-flex items-center gap-1 text-emerald-600">
                    <LuCheckCircle2 className="size-3.5" /> {formatPrice(discount)} off applied
                  </span>
                )}
                {couponState === "invalid" && (
                  <span className="inline-flex items-center gap-1 text-red-600">
                    <LuXCircle className="size-3.5" /> This code isn't valid
                  </span>
                )}
              </p>
            </div>
            <ButtonLink to="/shipping" size="lg" className="w-full">
              Checkout <LuArrowRight className="size-4" />
            </ButtonLink>
            <Link
              to="/search"
              className="block text-center text-sm font-medium text-brand-700 hover:underline dark:text-brand-400"
            >
              Continue shopping
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
};

export default Cart;
