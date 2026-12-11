import { LuIndianRupee, LuPackage, LuReceipt, LuUsers } from "react-icons/lu";
import { Link } from "react-router-dom";
import { Column } from "react-table";
import { BarChart } from "../../components/admin/Charts";
import DataTable from "../../components/admin/DataTable";
import { Card, ChartCard, ErrorCard, PageHeader, RankedBars, SegmentedBar, StatCard } from "../../components/admin/ui";
import { OrderStatusBadge } from "../../components/OrderStatus";
import { Skeleton } from "../../components/ui/Feedback";
import { usePageTitle } from "../../hooks";
import { compactINR, lastMonths } from "../../lib/chartTheme";
import { formatPrice } from "../../lib/utils";
import { useStatsQuery } from "../../redux/api/dashboardAPI";

type LatestRow = { _id: string; quantity: number; discount: number; total: number; status: string };

const latestColumns: Column<LatestRow>[] = [
  {
    Header: "Order",
    accessor: "_id",
    Cell: ({ value }: { value: string }) => (
      <Link to={`/admin/transaction/${value}`} className="font-medium hover:text-brand-700 hover:underline">
        #{value.slice(-8).toUpperCase()}
      </Link>
    ),
  },
  { Header: "Items", accessor: "quantity" },
  { Header: "Discount", accessor: "discount", Cell: ({ value }: { value: number }) => formatPrice(value) },
  { Header: "Total", accessor: "total", Cell: ({ value }: { value: number }) => <span className="font-medium">{formatPrice(value)}</span> },
  { Header: "Status", accessor: "status", Cell: ({ value }: { value: string }) => <OrderStatusBadge status={value} /> },
];

const Dashboard = () => {
  usePageTitle("Admin dashboard");
  const { data, isLoading, isError } = useStatsQuery();
  const stats = data?.stats;
  const months = lastMonths(6);

  return (
    <>
      <PageHeader title="Dashboard" description="How the store is doing this month." />

      {isError ? (
        <ErrorCard />
      ) : isLoading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          <Skeleton className="h-80 rounded-2xl sm:col-span-2 xl:col-span-3" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Revenue" value={formatPrice(stats.count.revenue)} change={stats.changePercent.revenue} icon={LuIndianRupee} />
            <StatCard label="Orders" value={stats.count.order.toLocaleString("en-IN")} change={stats.changePercent.order} icon={LuReceipt} />
            <StatCard label="Customers" value={stats.count.user.toLocaleString("en-IN")} change={stats.changePercent.user} icon={LuUsers} />
            <StatCard label="Products" value={stats.count.product.toLocaleString("en-IN")} change={stats.changePercent.product} icon={LuPackage} />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <ChartCard
              title="Revenue"
              description="Order totals per month, last 6 months"
              className="xl:col-span-2"
              table={{ headers: ["Month", "Revenue"], rows: months.map((m, i) => [m, formatPrice(stats.chart.revenue[i])]) }}
            >
              <BarChart labels={months} series={[{ label: "Revenue", data: stats.chart.revenue }]} format={compactINR} />
            </ChartCard>
            <Card title="Inventory" description="Share of products in each category">
              <RankedBars
                items={stats.categoriesCount.map((c) => {
                  const [label, value] = Object.entries(c)[0];
                  return { label, value };
                })}
              />
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <ChartCard
              title="Orders"
              description="Orders placed per month, last 6 months"
              className="xl:col-span-2"
              table={{ headers: ["Month", "Orders"], rows: months.map((m, i) => [m, stats.chart.order[i]]) }}
            >
              <BarChart labels={months} series={[{ label: "Orders", data: stats.chart.order }]} height={220} />
            </ChartCard>
            <Card title="Customers by gender">
              <SegmentedBar
                segments={[
                  { label: "Male", value: stats.userGenderRatio.male },
                  // The API counts everyone who isn't "male" here.
                  { label: "Female & other", value: stats.userGenderRatio.female },
                ]}
              />
            </Card>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Latest orders</h2>
              <Link to="/admin/transaction" className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-400">
                View all
              </Link>
            </div>
            <DataTable<LatestRow> columns={latestColumns} data={stats.latestTransaction} empty="No orders yet." />
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
