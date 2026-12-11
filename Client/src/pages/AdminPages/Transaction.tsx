import { useMemo, useState } from "react";
import { LuChevronRight } from "react-icons/lu";
import { Link } from "react-router-dom";
import { Column } from "react-table";
import DataTable from "../../components/admin/DataTable";
import { ErrorCard, PageHeader } from "../../components/admin/ui";
import { OrderStatusBadge } from "../../components/OrderStatus";
import { Select } from "../../components/ui/Form";
import { usePageTitle } from "../../hooks";
import { formatDate, formatPrice, ORDER_STEPS } from "../../lib/utils";
import { useAllOrderQuery } from "../../redux/api/orderAPI";

type Row = {
  _id: string;
  customer: string;
  items: number;
  discount: number;
  total: number;
  status: string;
  createdAt: string;
};

const columns: Column<Row>[] = [
  {
    Header: "Order",
    accessor: "_id",
    Cell: ({ value }: { value: string }) => <span className="font-medium">#{value.slice(-8).toUpperCase()}</span>,
  },
  { Header: "Customer", accessor: "customer" },
  { Header: "Date", accessor: "createdAt", Cell: ({ value }: { value: string }) => formatDate(value) },
  { Header: "Items", accessor: "items" },
  { Header: "Discount", accessor: "discount", Cell: ({ value }: { value: number }) => formatPrice(value) },
  { Header: "Total", accessor: "total", Cell: ({ value }: { value: number }) => <span className="font-medium">{formatPrice(value)}</span> },
  { Header: "Status", accessor: "status", Cell: ({ value }: { value: string }) => <OrderStatusBadge status={value} /> },
  {
    Header: "",
    id: "actions",
    disableSortBy: true,
    accessor: "_id",
    Cell: ({ value }: { value: string }) => (
      <Link
        to={`/admin/transaction/${value}`}
        className="inline-flex items-center gap-0.5 rounded-md px-2 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950"
      >
        Manage <LuChevronRight className="size-4" />
      </Link>
    ),
  },
];

const Transaction = () => {
  usePageTitle("Orders");
  const { data, isLoading, isError } = useAllOrderQuery("");
  const [status, setStatus] = useState("");

  const rows = useMemo<Row[]>(
    () =>
      [...(data?.orders ?? [])]
        .reverse() // newest first
        .filter((o) => !status || o.status === status)
        .map((o) => ({
          _id: o._id,
          customer: o.user?.name ?? "Deleted user",
          items: (o.orderItems ?? []).reduce((n, i) => n + i.quantity, 0),
          discount: o.discount,
          total: o.total,
          status: o.status,
          createdAt: o.createdAt ?? "",
        })),
    [data, status]
  );

  return (
    <>
      <PageHeader title="Orders" description="Every order placed in the store." />
      {isError ? (
        <ErrorCard />
      ) : (
        <DataTable<Row>
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search by customer or order ID"
          empty={status ? `No ${status.toLowerCase()} orders.` : "No orders yet."}
          toolbar={
            <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="h-9 w-40">
              <option value="">All statuses</option>
              {[...ORDER_STEPS, "Cancelled"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          }
        />
      )}
    </>
  );
};

export default Transaction;
