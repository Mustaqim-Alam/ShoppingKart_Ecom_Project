import { ReactNode } from "react";
import { useSelector } from "react-redux";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "../lib/utils";
import { cartReducerInitialState } from "../types/reducerTypes";

const Row = ({ label, value, className }: { label: string; value: ReactNode; className?: string }) => (
  <div className={`flex justify-between text-sm ${className ?? ""}`}>
    <dt className="text-zinc-600 dark:text-zinc-400">{label}</dt>
    <dd className="font-medium">{value}</dd>
  </div>
);

/** Price breakdown of the current cart, with optional extra content (coupon, button). */
const OrderSummary = ({ children }: { children?: ReactNode }) => {
  const { subTotal, tax, shippingCharge, discount, total } = useSelector(
    (state: { cartReducer: cartReducerInitialState }) => state.cartReducer
  );
  // calculatePrice makes shipping free only when subTotal > FREE_SHIPPING_THRESHOLD.
  const toFreeShipping = FREE_SHIPPING_THRESHOLD + 1 - subTotal;

  return (
    <section
      aria-labelledby="summary-heading"
      className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 id="summary-heading" className="text-lg font-semibold">
        Order summary
      </h2>

      {subTotal > 0 && (
        <div className="mt-4">
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {toFreeShipping > 0 ? (
              <>
                Add <strong>{formatPrice(toFreeShipping)}</strong> more for free shipping
              </>
            ) : (
              "You've unlocked free shipping"
            )}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${Math.min(100, (subTotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <dl className="mt-6 space-y-3">
        <Row label="Subtotal" value={formatPrice(subTotal)} />
        <Row label="Shipping" value={shippingCharge ? formatPrice(shippingCharge) : "Free"} />
        <Row label="Tax (18% GST)" value={formatPrice(tax)} />
        {discount > 0 && (
          <Row
            label="Discount"
            value={<span className="text-emerald-600">−{formatPrice(discount)}</span>}
          />
        )}
        <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <Row label="Total" value={formatPrice(total)} className="text-base [&_dt]:font-semibold [&_dt]:text-zinc-900 dark:[&_dt]:text-white" />
        </div>
      </dl>

      {children && <div className="mt-6 space-y-4">{children}</div>}
    </section>
  );
};

export default OrderSummary;
