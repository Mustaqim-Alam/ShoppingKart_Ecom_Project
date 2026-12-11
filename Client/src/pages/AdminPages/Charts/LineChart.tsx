import { AreaChart } from "../../../components/admin/Charts";
import { ChartCard, ErrorCard, PageHeader } from "../../../components/admin/ui";
import { Skeleton } from "../../../components/ui/Feedback";
import { usePageTitle } from "../../../hooks";
import { compactINR, lastMonths } from "../../../lib/chartTheme";
import { formatPrice } from "../../../lib/utils";
import { useLineQuery } from "../../../redux/api/dashboardAPI";

const LineCharts = () => {
  usePageTitle("Trends");
  const { data, isLoading, isError } = useLineQuery();
  const charts = data?.charts;
  const months = lastMonths(12);

  // Each measure gets its own chart: rupees and counts never share an axis.
  const panels = charts
    ? [
        { title: "Revenue", description: "Order totals per month", data: charts.revenue, money: true },
        { title: "Discounts given", description: "Coupon discounts per month", data: charts.discount, money: true },
        { title: "New customers", description: "Sign-ups per month", data: charts.users, money: false },
        { title: "New products", description: "Products added per month", data: charts.products, money: false },
      ]
    : [];

  return (
    <>
      <PageHeader title="Trends" description="The last 12 months, one measure per chart." />
      {isError ? (
        <ErrorCard />
      ) : isLoading || !charts ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {panels.map((p) => (
            <ChartCard
              key={p.title}
              title={p.title}
              description={p.description}
              table={{
                headers: ["Month", p.title],
                rows: months.map((m, i) => [m, p.money ? formatPrice(p.data[i]) : p.data[i]]),
              }}
            >
              <AreaChart labels={months} data={p.data} label={p.title} format={p.money ? compactINR : undefined} height={220} />
            </ChartCard>
          ))}
        </div>
      )}
    </>
  );
};

export default LineCharts;
