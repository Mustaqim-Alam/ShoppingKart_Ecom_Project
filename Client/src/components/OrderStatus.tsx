import { Badge } from "./ui/Feedback";

/** Coloured pill for an order status (Processing / Shipped / Delivered). */
export const OrderStatusBadge = ({ status }: { status: string }) => {
  const s = status.toLowerCase();
  const tone = s === "delivered" ? "success" : s === "shipped" ? "brand" : s === "cancelled" ? "danger" : "warning";
  return (
    <Badge tone={tone} className="capitalize">
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </Badge>
  );
};
