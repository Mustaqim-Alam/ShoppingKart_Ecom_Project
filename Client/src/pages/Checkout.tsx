import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { LuAlertCircle, LuArrowLeft, LuBanknote, LuCreditCard, LuLock, LuMapPin } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, ButtonLink } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Feedback";
import ProductImage from "../components/ui/ProductImage";
import { usePageTitle, useTheme } from "../hooks";
import { cn, formatPrice } from "../lib/utils";
import { useNewOrderMutation, useQuoteQuery } from "../redux/api/orderAPI";
import { useCreatePaymentMutation } from "../redux/api/paymentAPI";
import { resetCart } from "../redux/reducer/cartReducer";
import { CheckoutCart, MessageResponse, QuoteResponse } from "../types/apiTypes";
import { cartReducerInitialState } from "../types/reducerTypes";
import { shippingInfo } from "../types/types";
import { CheckoutSteps } from "./Shipping";

// Card payments need the Stripe publishable key (pk_test_… or pk_live_…) in Client/.env.
// Without it the store still works with cash on delivery.
const stripeKey = import.meta.env.VITE_STRIPE_KEY as string | undefined;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

type Method = "cod" | "card";

const errorMessage = (err: unknown, fallback: string) =>
  ((err as FetchBaseQueryError)?.data as MessageResponse | undefined)?.message ?? fallback;

const MethodOption = ({
  value,
  current,
  onSelect,
  icon,
  title,
  description,
  disabled,
}: {
  value: Method;
  current: Method;
  onSelect: (m: Method) => void;
  icon: ReactNode;
  title: string;
  description: string;
  disabled?: boolean;
}) => (
  <label
    className={cn(
      "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
      current === value
        ? "border-brand-600 bg-brand-50/60 ring-1 ring-brand-600 dark:bg-brand-950/40"
        : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
      disabled && "cursor-not-allowed opacity-60 hover:border-zinc-200"
    )}
  >
    <input
      type="radio"
      name="payment-method"
      value={value}
      checked={current === value}
      onChange={() => onSelect(value)}
      disabled={disabled}
      className="mt-1 accent-brand-600"
    />
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-brand-700 shadow-xs dark:bg-zinc-800 dark:text-brand-300">
      {icon}
    </span>
    <span>
      <span className="block text-sm font-medium">{title}</span>
      <span className="block text-xs text-zinc-500">{description}</span>
    </span>
  </label>
);

/** Card form inside Stripe Elements. Calls onPaid with the PaymentIntent id once the charge succeeds. */
const CardForm = ({ total, onPaid, busy }: { total: number; onPaid: (id: string) => Promise<void>; busy: boolean }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setError(null);
    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      // Only used by payment methods that redirect to a bank page
      confirmParams: { return_url: `${window.location.origin}/checkout` },
    });
    if (payError) setError(payError.message ?? "Your payment didn't go through.");
    else if (paymentIntent?.status === "succeeded") await onPaid(paymentIntent.id);
    else setError("Your payment is still processing. We'll confirm the order once it clears.");
    setPaying(false);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {!ready && <Skeleton className="h-40 rounded-xl" />}
      <PaymentElement onReady={() => setReady(true)} options={{ layout: "tabs" }} />
      {error && (
        <p role="alert" className="flex gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          <LuAlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" loading={paying || busy} disabled={!stripe || !ready}>
        {!(paying || busy) && <LuLock className="size-4" />} Pay {formatPrice(total)}
      </Button>
      {stripeKey?.startsWith("pk_test_") && (
        <p className="text-center text-xs text-zinc-500">
          Test mode: use card <span className="font-mono">4242 4242 4242 4242</span>, any future date and any CVC.
        </p>
      )}
    </form>
  );
};

/** Creates the PaymentIntent (amount set by the server) and mounts the Stripe card form. */
const CardPayment = ({
  cart,
  shipping,
  total,
  onPaid,
  busy,
}: {
  cart: CheckoutCart;
  shipping: shippingInfo;
  total: number;
  onPaid: (id: string) => Promise<void>;
  busy: boolean;
}) => {
  const { theme } = useTheme();
  const [createPayment, { data, error, isLoading }] = useCreatePaymentMutation();
  const started = useRef(false);

  useEffect(() => {
    // Once per mount (the parent remounts this when the total changes)
    if (started.current) return;
    started.current = true;
    createPayment({ ...cart, shippingInfo: shipping });
  }, [cart, shipping, createPayment]);

  const options = useMemo(
    () =>
      data && {
        clientSecret: data.clientSecret,
        appearance: {
          theme: theme === "dark" ? ("night" as const) : ("stripe" as const),
          variables: {
            colorPrimary: "#0d9488",
            borderRadius: "8px",
            fontFamily: "Inter, system-ui, sans-serif",
            fontSizeBase: "14px",
          },
        },
        fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" }],
      },
    [data, theme]
  );

  if (error)
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
        {errorMessage(error, "Couldn't start the card payment. Try again, or choose cash on delivery.")}
      </p>
    );
  if (isLoading || !options) return <Skeleton className="h-48 rounded-xl" />;

  return (
    // key: Stripe's appearance is set when Elements mounts, so remount on theme change
    <Elements key={theme} stripe={stripePromise} options={options}>
      <CardForm total={total} onPaid={onPaid} busy={busy} />
    </Elements>
  );
};

const SummaryRow = ({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) => (
  <div className={cn("flex justify-between text-sm", strong && "text-base font-semibold")}>
    <dt className={strong ? "" : "text-zinc-600 dark:text-zinc-400"}>{label}</dt>
    <dd className="font-medium">{value}</dd>
  </div>
);

const QuoteSummary = ({ quote }: { quote: QuoteResponse }) => (
  <section aria-labelledby="summary-heading" className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
    <h2 id="summary-heading" className="text-lg font-semibold">Order summary</h2>
    {/* pt-2: room for the quantity badges, which sit above each thumbnail */}
    <ul className="mt-3 max-h-64 space-y-3 overflow-y-auto pt-2">
      {quote.orderItems.map((item) => (
        <li key={item.productId} className="flex items-center gap-3 text-sm">
          <div className="relative size-12 shrink-0 rounded-lg bg-white dark:bg-zinc-800">
            <ProductImage photo={item.photo} alt="" className="rounded-lg p-1" />
            <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-zinc-700 text-[10px] font-semibold text-white">
              {item.quantity}
            </span>
          </div>
          <span className="line-clamp-2 flex-1">{item.name}</span>
          <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
        </li>
      ))}
    </ul>
    <dl className="mt-5 space-y-3 border-t border-zinc-200 pt-5 dark:border-zinc-800">
      <SummaryRow label="Subtotal" value={formatPrice(quote.subTotal)} />
      <SummaryRow label="Shipping" value={quote.shippingCharge ? formatPrice(quote.shippingCharge) : "Free"} />
      <SummaryRow label="Tax (18% GST)" value={formatPrice(quote.tax)} />
      {quote.discount > 0 && (
        <SummaryRow
          label={`Coupon ${quote.coupon ?? ""}`}
          value={<span className="text-emerald-600">−{formatPrice(quote.discount)}</span>}
        />
      )}
      <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <SummaryRow label="Total" value={formatPrice(quote.total)} strong />
      </div>
    </dl>
  </section>
);

const Checkout = () => {
  usePageTitle("Payment");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { cartItems, coupon, shippingInfo: shipping } = useSelector(
    (state: { cartReducer: cartReducerInitialState }) => state.cartReducer
  );

  const cart: CheckoutCart = useMemo(
    () => ({
      items: cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      coupon: coupon || undefined,
    }),
    [cartItems, coupon]
  );

  const { data: quote, error: quoteError, isFetching } = useQuoteQuery(cart, {
    skip: cartItems.length === 0,
    refetchOnMountOrArgChange: true,
  });
  const [newOrder] = useNewOrderMutation();
  const [method, setMethod] = useState<Method>("cod");
  const [placing, setPlacing] = useState(false);
  const placed = useRef(false);

  // Nothing to pay for, or no address yet: go back a step
  useEffect(() => {
    if (placed.current) return;
    if (cartItems.length === 0) navigate("/cart", { replace: true });
    else if (!shipping.address) navigate("/shipping", { replace: true });
  }, [cartItems.length, shipping.address, navigate]);

  const placeOrder = async (paymentMethod: Method, paymentIntentId?: string) => {
    setPlacing(true);
    const res = await newOrder({ ...cart, shippingInfo: shipping, paymentMethod, paymentIntentId });
    if ("data" in res && res.data) {
      placed.current = true;
      navigate(`/order/${res.data.orderId}`, { replace: true, state: { placed: true } });
      dispatch(resetCart());
      toast.success("Order placed. Thank you!");
    } else {
      toast.error(errorMessage(res.error, "Couldn't place your order. Please try again."), { duration: 6000 });
      setPlacing(false);
    }
  };

  // Back from a payment method that redirects to the bank (Stripe adds these params)
  useEffect(() => {
    const intent = params.get("payment_intent");
    const status = params.get("redirect_status");
    if (!intent || !status) return;
    setParams({}, { replace: true });
    if (status === "succeeded") placeOrder("card", intent);
    else toast.error("Your payment didn't go through. Please try again.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (cartItems.length === 0 && !placed.current) return null;

  return (
    <div className="container-page py-8 lg:py-12">
      <Link
        to="/shipping"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
      >
        <LuArrowLeft className="size-4" /> Back to shipping
      </Link>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Payment</h1>
        <CheckoutSteps current={2} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-6">
          <section className="flex items-start gap-3 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            <LuMapPin className="mt-0.5 size-5 shrink-0 text-brand-600" />
            <div className="flex-1 text-sm">
              <h2 className="font-semibold">Delivering to</h2>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {shipping.address}, {shipping.city}, {shipping.state} {shipping.pincode}, {shipping.country}
              </p>
            </div>
            <Link to="/shipping" className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-400">
              Change
            </Link>
          </section>

          <section className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800" aria-labelledby="method-heading">
            <h2 id="method-heading" className="font-semibold">Payment method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="method-heading">
              <MethodOption value="cod" current={method} onSelect={setMethod} icon={<LuBanknote className="size-5" />}
                title="Cash on delivery" description="Pay in cash or UPI when it arrives" />
              <MethodOption value="card" current={method} onSelect={setMethod} icon={<LuCreditCard className="size-5" />}
                title="Credit or debit card"
                description={stripePromise ? "Visa, Mastercard, RuPay · secured by Stripe" : "Not set up on this store yet"}
                disabled={!stripePromise} />
            </div>

            <div className="mt-6">
              {!quote ? (
                <Skeleton className="h-12 rounded-lg" />
              ) : method === "cod" ? (
                <Button size="lg" className="w-full" loading={placing} disabled={isFetching || !!quoteError}
                  onClick={() => placeOrder("cod")}>
                  Place order · {formatPrice(quote.total)}
                </Button>
              ) : (
                <CardPayment key={quote.total} cart={cart} shipping={shipping} total={quote.total}
                  busy={placing} onPaid={(id) => placeOrder("card", id)} />
              )}
            </div>
          </section>
        </div>

        <div className="lg:sticky lg:top-24">
          {quoteError ? (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm dark:border-red-900 dark:bg-red-950/40">
              <p className="flex gap-2 font-medium text-red-800 dark:text-red-200">
                <LuAlertCircle className="mt-0.5 size-4 shrink-0" />
                {errorMessage(quoteError, "We couldn't price your cart.")}
              </p>
              <ButtonLink to="/cart" variant="outline" size="sm" className="mt-4">Review cart</ButtonLink>
            </div>
          ) : quote ? (
            <QuoteSummary quote={quote} />
          ) : (
            <Skeleton className="h-80 rounded-2xl" />
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
