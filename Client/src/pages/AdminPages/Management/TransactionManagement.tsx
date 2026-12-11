import { LuArrowLeft, LuCheck, LuMapPin, LuPackageX, LuTrash2, LuTruck, LuUser, LuXCircle } from "react-icons/lu";
import { Link, useNavigate, useParams } from "react-router-dom";
import { resToast } from "../../../../Utils/features";
import { Card, PageHeader } from "../../../components/admin/ui";
import { OrderStatusBadge } from "../../../components/OrderStatus";
import { Button, ButtonLink } from "../../../components/ui/Button";
import { Badge, EmptyState, Skeleton } from "../../../components/ui/Feedback";
import ProductImage from "../../../components/ui/ProductImage";
import { usePageTitle } from "../../../hooks";
import { cn, formatDate, formatPrice, ORDER_STEPS } from "../../../lib/utils";
import {
  useCancelOrderMutation,
  useDeleteOrderMutation,
  useOrderDetailsQuery,
  useUpdateOrderMutation,
} from "../../../redux/api/orderAPI";

const TransactionManagement = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useOrderDetailsQuery(id);
  const [updateOrder, { isLoading: updating }] = useUpdateOrderMutation();
  const [deleteOrder, { isLoading: deleting }] = useDeleteOrderMutation();
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation();
  const order = data?.order;
  usePageTitle(order ? `Order #${order._id.slice(-8).toUpperCase()}` : "Order");

  if (isLoading)
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );

  if (isError || !order)
    return (
      <EmptyState
        icon={<LuPackageX />}
        title="Order not found"
        description="It may have been deleted."
        action={<ButtonLink to="/admin/transaction">Back to orders</ButtonLink>}
      />
    );

  const cancelled = order.status === "Cancelled";
  const step = ORDER_STEPS.findIndex((s) => s === order.status);
  const next = step >= 0 ? ORDER_STEPS[step + 1] : undefined;
  const method = order.paymentMethod ?? "cod";
  const paymentStatus = order.paymentStatus ?? "pending";
  const { address, city, state, pincode, country } = order.shippingInfo;

  const advance = async () => resToast(await updateOrder({ orderId: order._id }), null, "");
  const cancel = async () => {
    const note = method === "card" && paymentStatus === "paid" ? " The customer's card will be refunded." : "";
    if (!window.confirm(`Cancel this order and put the items back in stock?${note}`)) return;
    resToast(await cancelOrder(order._id), null, "");
  };
  const remove = async () => {
    if (!window.confirm("Delete this order? This can't be undone.")) return;
    resToast(await deleteOrder({ orderId: order._id }), navigate, "/admin/transaction");
  };

  return (
    <>
      <Link to="/admin/transaction" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
        <LuArrowLeft className="size-4" /> Orders
      </Link>
      <PageHeader
        title={`Order #${order._id.slice(-8).toUpperCase()}`}
        description={order.createdAt ? `Placed on ${formatDate(order.createdAt)}` : undefined}
        actions={<OrderStatusBadge status={order.status} />}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card title="Fulfilment">
            {cancelled ? (
              <p className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                <LuXCircle className="size-5 text-zinc-400" />
                Cancelled{order.cancelledAt ? ` on ${formatDate(order.cancelledAt)}` : ""}. Items were returned to stock.
              </p>
            ) : (
            <ol className="grid grid-cols-3">
              {ORDER_STEPS.map((s, i) => (
                <li key={s} className="relative flex flex-col items-center gap-2 text-center">
                  {i > 0 && (
                    <span
                      aria-hidden
                      className={cn("absolute top-4 right-1/2 h-0.5 w-full -translate-y-1/2", i <= step ? "bg-brand-600" : "bg-zinc-200 dark:bg-zinc-800")}
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 grid size-8 place-items-center rounded-full text-sm font-semibold",
                      i <= step ? "bg-brand-600 text-white" : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800"
                    )}
                  >
                    {i <= step ? <LuCheck className="size-4" /> : i + 1}
                  </span>
                  <span className={cn("text-sm", i <= step ? "font-medium" : "text-zinc-500")}>{s}</span>
                </li>
              ))}
            </ol>
            )}
            {(next || order.status === "Processing") && (
              <div className="mt-6 flex flex-wrap justify-end gap-2">
                {order.status === "Processing" && (
                  <Button variant="outline" onClick={cancel} loading={cancelling} className="text-red-600 dark:text-red-400">
                    Cancel order
                  </Button>
                )}
                {next && (
                  <Button onClick={advance} loading={updating}>
                    <LuTruck className="size-4" /> Mark as {next.toLowerCase()}
                  </Button>
                )}
              </div>
            )}
          </Card>

          <Card title={`Items (${order.orderItems.length})`}>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {order.orderItems.map((item) => (
                <li key={item._id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                    <ProductImage photo={item.photo} alt={item.name} className="p-1" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/product/${item.productId}`} className="block truncate font-medium hover:underline">
                      {item.name}
                    </Link>
                    <p className="text-sm text-zinc-500">{item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <span className="font-medium tabular-nums">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="flex items-center gap-2 text-sm font-semibold"><LuUser className="size-4 text-brand-600" /> Customer</h2>
            <p className="mt-2 text-sm">{order.user?.name ?? "Deleted user"}</p>
            <h2 className="mt-5 flex items-center gap-2 text-sm font-semibold"><LuMapPin className="size-4 text-brand-600" /> Ship to</h2>
            <address className="mt-2 text-sm text-zinc-600 not-italic dark:text-zinc-400">
              {address}<br />{city}, {state} {pincode}<br />{country}
            </address>
          </Card>

          <Card title="Payment">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="font-medium">{method === "card" ? "Card (Stripe)" : "Cash on delivery"}</span>
              <Badge tone={paymentStatus === "paid" ? "success" : paymentStatus === "refunded" ? "neutral" : "warning"} className="capitalize">
                {paymentStatus === "pending" ? "To collect" : paymentStatus}
              </Badge>
            </div>
            <dl className="space-y-2 text-sm">
              {[
                ["Subtotal", formatPrice(order.subTotal)],
                ["Shipping", order.shippingCharge ? formatPrice(order.shippingCharge) : "Free"],
                ["Tax", formatPrice(order.tax)],
                ["Discount", order.discount ? `−${formatPrice(order.discount)}` : "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-zinc-500">{k}</dt>
                  <dd className="tabular-nums">{v}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-zinc-200 pt-2 font-semibold dark:border-zinc-800">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Card>

          <Button variant="outline" onClick={remove} loading={deleting} className="w-full text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950">
            <LuTrash2 className="size-4" /> Delete order
          </Button>
        </div>
      </div>
    </>
  );
};

export default TransactionManagement;
