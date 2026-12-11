import { LuArrowLeft, LuBanknote, LuCheck, LuCreditCard, LuMapPin, LuPackageCheck, LuPackageX, LuXCircle } from "react-icons/lu";
import { Link, useLocation, useParams } from "react-router-dom";
import { resToast } from "../../Utils/features";
import { OrderStatusBadge } from "../components/OrderStatus";
import { Button, ButtonLink } from "../components/ui/Button";
import { Badge, EmptyState, Skeleton } from "../components/ui/Feedback";
import { usePageTitle } from "../hooks";
import ProductImage from "../components/ui/ProductImage";
import { cn, formatDate, formatPrice, ORDER_STEPS } from "../lib/utils";
import { useCancelOrderMutation, useOrderDetailsQuery } from "../redux/api/orderAPI";

const paymentLabel = {
  pending: { text: "Pay on delivery", tone: "warning" },
  paid: { text: "Paid", tone: "success" },
  refunded: { text: "Refunded", tone: "neutral" },
} as const;

const OrderDetails = () => {
  const { id = "" } = useParams();
  const location = useLocation();
  const justPlaced = (location.state as { placed?: boolean } | null)?.placed;
  const { data, isLoading, isError } = useOrderDetailsQuery(id);
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation();
  const order = data?.order;
  usePageTitle(order ? `Order #${order._id.slice(-8).toUpperCase()}` : "Order");

  if (isLoading)
    return (
      <div className="container-page max-w-4xl space-y-4 py-12">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );

  if (isError || !order)
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<LuPackageX />}
          title="Order not found"
          description="It may not exist, or it belongs to another account."
          action={<ButtonLink to="/orders">Back to my orders</ButtonLink>}
        />
      </div>
    );

  const stepIndex = ORDER_STEPS.findIndex((s) => s.toLowerCase() === order.status.toLowerCase());
  const { address, city, state, pincode, country } = order.shippingInfo;
  const method = order.paymentMethod ?? "cod";
  const payment = paymentLabel[order.paymentStatus ?? "pending"];

  const onCancel = async () => {
    const note = method === "card" && order.paymentStatus === "paid" ? " Your card will be refunded." : "";
    if (!window.confirm(`Cancel this order?${note}`)) return;
    resToast(await cancelOrder(order._id), null, "");
  };

  return (
    <div className="container-page max-w-4xl py-8 lg:py-12">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
      >
        <LuArrowLeft className="size-4" /> My orders
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          {order.createdAt && (
            <p className="mt-1 text-sm text-zinc-500">Placed on {formatDate(order.createdAt)}</p>
          )}
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {justPlaced && order.status === "Processing" && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-brand-50 p-5 text-sm dark:bg-brand-950/50">
          <LuPackageCheck className="size-6 shrink-0 text-brand-700 dark:text-brand-300" />
          <div>
            <p className="font-semibold">Thanks, your order is confirmed!</p>
            <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
              We're getting it ready. You can follow its progress here and in My orders.
            </p>
          </div>
        </div>
      )}

      {order.status === "Cancelled" && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-zinc-100 p-5 text-sm dark:bg-zinc-900">
          <LuXCircle className="size-5 shrink-0 text-zinc-500" />
          <div>
            <p className="font-semibold">This order was cancelled{order.cancelledAt ? ` on ${formatDate(order.cancelledAt)}` : ""}.</p>
            {order.paymentStatus === "refunded" && (
              <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                Your refund of {formatPrice(order.total)} is on its way to your card (5-7 working days).
              </p>
            )}
          </div>
        </div>
      )}

      {/* Status timeline */}
      {stepIndex >= 0 && (
        <ol className="mt-8 grid grid-cols-3 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          {ORDER_STEPS.map((step, i) => {
            const done = i <= stepIndex;
            return (
              <li key={step} className="relative flex flex-col items-center gap-2 text-center">
                {i > 0 && (
                  <span
                    className={cn(
                      "absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2",
                      done ? "bg-brand-600" : "bg-zinc-200 dark:bg-zinc-800"
                    )}
                    aria-hidden
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 grid size-8 place-items-center rounded-full text-sm font-semibold",
                    done ? "bg-brand-600 text-white" : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800"
                  )}
                >
                  {done ? <LuCheck className="size-4" /> : i + 1}
                </span>
                <span className={cn("text-sm", done ? "font-medium" : "text-zinc-500")}>{step}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_280px]">
        <section aria-labelledby="items-heading">
          <h2 id="items-heading" className="text-lg font-semibold">Items</h2>
          <ul className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {order.orderItems.map((item) => (
              <li key={item._id} className="flex items-center gap-4 py-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
                  <ProductImage photo={item.photo} alt={item.name} className="p-1.5" />
                </div>
                <div className="flex-1">
                  <Link to={`/product/${item.productId}`} className="font-medium hover:underline">
                    {item.name}
                  </Link>
                  <p className="text-sm text-zinc-500">
                    {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <span className="font-medium">{formatPrice(item.quantity * item.price)}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <LuMapPin className="size-4 text-brand-600" /> Delivery address
            </h2>
            <address className="mt-2 text-sm text-zinc-600 not-italic dark:text-zinc-400">
              {address}
              <br />
              {city}, {state} {pincode}
              <br />
              {country}
            </address>
          </section>

          <section className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Payment</h2>
              <Badge tone={payment.tone} className="whitespace-nowrap">{payment.text}</Badge>
            </div>
            <p className="mt-2 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              {method === "card" ? <LuCreditCard className="size-4 text-brand-600" /> : <LuBanknote className="size-4 text-brand-600" />}
              {method === "card" ? "Credit or debit card" : "Cash on delivery"}
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            <h2 className="text-sm font-semibold">Payment summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                ["Subtotal", formatPrice(order.subTotal)],
                ["Shipping", order.shippingCharge ? formatPrice(order.shippingCharge) : "Free"],
                ["Tax", formatPrice(order.tax)],
                ...(order.discount ? [["Discount", `−${formatPrice(order.discount)}`]] : []),
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-zinc-500">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-zinc-200 pt-2 font-semibold dark:border-zinc-800">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          {order.status === "Processing" && (
            <div>
              <Button variant="outline" className="w-full text-red-600 dark:text-red-400" loading={cancelling} onClick={onCancel}>
                Cancel order
              </Button>
              <p className="mt-2 text-center text-xs text-zinc-500">You can cancel until it ships.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default OrderDetails;
