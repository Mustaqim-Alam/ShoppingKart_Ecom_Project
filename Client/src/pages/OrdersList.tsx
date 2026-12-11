import { LuChevronRight, LuPackage } from "react-icons/lu";
import { Link } from "react-router-dom";
import { OrderStatusBadge } from "../components/OrderStatus";
import { ButtonLink } from "../components/ui/Button";
import { EmptyState, Skeleton } from "../components/ui/Feedback";
import { usePageTitle } from "../hooks";
import ProductImage from "../components/ui/ProductImage";
import { formatDate, formatPrice } from "../lib/utils";
import { useMyOrderQuery } from "../redux/api/orderAPI";
import { CustomError } from "../types/apiTypes";

const OrdersList = () => {
  usePageTitle("My orders");
  // The server reads the user from the auth token; the argument is only a cache key.
  const { data, isLoading, isError, error } = useMyOrderQuery("");
  const orders = [...(data?.orders ?? [])].reverse(); // newest first

  return (
    <div className="container-page max-w-4xl py-8 lg:py-12">
      <h1 className="text-3xl font-bold tracking-tight">My orders</h1>
      <p className="mt-1 text-sm text-zinc-500">Check the status of recent orders.</p>

      <div className="mt-8 space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
        ) : isError ? (
          <EmptyState
            icon={<LuPackage />}
            title="Couldn't load your orders"
            description={(error as CustomError)?.data?.message}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<LuPackage />}
            title="No orders yet"
            description="When you place an order, it will show up here."
            action={<ButtonLink to="/search">Start shopping</ButtonLink>}
          />
        ) : (
          orders.map((order) => {
            const items = order.orderItems ?? [];
            const count = items.reduce((n, i) => n + i.quantity, 0);
            return (
              <Link
                key={order._id}
                to={`/order/${order._id}`}
                className="group block rounded-2xl border border-zinc-200 p-5 transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:hover:border-zinc-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {formatDate(order.createdAt)} · {count} item{count === 1 ? "" : "s"}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="flex -space-x-3">
                    {items.slice(0, 4).map((item) => (
                      <div
                        key={item._id}
                        className="size-12 overflow-hidden rounded-full border-2 border-white bg-zinc-100 dark:border-zinc-950 dark:bg-zinc-800"
                      >
                        <ProductImage photo={item.photo} alt={item.name} className="p-1" />
                      </div>
                    ))}
                    {items.length > 4 && (
                      <span className="grid size-12 place-items-center rounded-full border-2 border-white bg-zinc-100 text-xs font-medium dark:border-zinc-950 dark:bg-zinc-800">
                        +{items.length - 4}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{formatPrice(order.total)}</span>
                    <LuChevronRight className="size-5 text-zinc-400 transition group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
};

export default OrdersList;
