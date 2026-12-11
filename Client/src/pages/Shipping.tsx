import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { LuArrowLeft, LuCheck, LuLock } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import OrderSummary from "../components/OrderSummary";
import { Button } from "../components/ui/Button";
import { Field, Input, Select } from "../components/ui/Form";
import { usePageTitle } from "../hooks";
import ProductImage from "../components/ui/ProductImage";
import { cn, formatPrice } from "../lib/utils";
import { calculatePrice, saveShippingInfo } from "../redux/reducer/cartReducer";
import { cartReducerInitialState } from "../types/reducerTypes";
import { shippingInfo } from "../types/types";

const steps = ["Cart", "Shipping", "Payment"];

export const CheckoutSteps = ({ current }: { current: number }) => (
  <ol className="flex items-center gap-2 text-sm" aria-label="Checkout progress">
    {steps.map((step, i) => (
      <li key={step} className="flex items-center gap-2">
        <span
          className={cn(
            "grid size-6 place-items-center rounded-full text-xs font-semibold",
            i < current && "bg-brand-600 text-white",
            i === current && "border-2 border-brand-600 text-brand-700 dark:text-brand-400",
            i > current && "border border-zinc-300 text-zinc-400 dark:border-zinc-700"
          )}
          aria-current={i === current ? "step" : undefined}
        >
          {i < current ? <LuCheck className="size-3.5" /> : i + 1}
        </span>
        <span className={cn(i > current ? "text-zinc-400" : "font-medium")}>{step}</span>
        {i < steps.length - 1 && <span className="mx-1 h-px w-8 bg-zinc-300 dark:bg-zinc-700" />}
      </li>
    ))}
  </ol>
);

const Shipping = () => {
  usePageTitle("Shipping");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, shippingInfo: saved } = useSelector(
    (state: { cartReducer: cartReducerInitialState }) => state.cartReducer
  );

  const [form, setForm] = useState<shippingInfo>({ ...saved, country: saved.country || "India" });

  useEffect(() => {
    if (cartItems.length === 0) navigate("/cart");
    else dispatch(calculatePrice());
  }, [cartItems, navigate, dispatch]);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(saveShippingInfo(form));
    navigate("/checkout");
  };

  return (
    <div className="container-page py-8 lg:py-12">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
      >
        <LuArrowLeft className="size-4" /> Back to cart
      </Link>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Shipping address</h1>
        <CheckoutSteps current={1} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
        <form
          onSubmit={onSubmit}
          className="grid gap-5 rounded-2xl border border-zinc-200 p-6 sm:grid-cols-2 dark:border-zinc-800"
        >
          <Field label="Street address" htmlFor="address" className="sm:col-span-2">
            <Input id="address" name="address" value={form.address} onChange={onChange}
              autoComplete="street-address" required placeholder="House no., street, area" />
          </Field>
          <Field label="City" htmlFor="city">
            <Input id="city" name="city" value={form.city} onChange={onChange}
              autoComplete="address-level2" required />
          </Field>
          <Field label="State" htmlFor="state">
            <Input id="state" name="state" value={form.state} onChange={onChange}
              autoComplete="address-level1" required />
          </Field>
          <Field label="PIN code" htmlFor="pincode" hint="6 digits">
            <Input id="pincode" name="pincode" value={form.pincode} onChange={onChange}
              inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6}
              autoComplete="postal-code" required />
          </Field>
          <Field label="Country" htmlFor="country">
            <Select id="country" name="country" value={form.country} onChange={onChange}
              autoComplete="country-name" required>
              <option value="India">India</option>
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              <LuLock className="size-4" /> Continue to payment
            </Button>
          </div>
        </form>

        <div className="lg:sticky lg:top-24">
          <OrderSummary>
            <ul className="max-h-64 space-y-3 overflow-y-auto border-t border-zinc-200 pt-4 dark:border-zinc-800">
              {cartItems.map((item) => (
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
          </OrderSummary>
        </div>
      </div>
    </div>
  );
};

export default Shipping;
