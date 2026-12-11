import { BarChart } from "../../../components/admin/Charts";
import { ChartCard, ErrorCard, PageHeader } from "../../../components/admin/ui";
import { Skeleton } from "../../../components/ui/Feedback";
import { usePageTitle } from "../../../hooks";
import { lastMonths } from "../../../lib/chartTheme";
import { useBarQuery } from "../../../redux/api/dashboardAPI";

const BarCharts = () => {
  usePageTitle("Growth");
  const { data, isLoading, isError } = useBarQuery();
  const charts = data?.charts;
  const six = lastMonths(6);
  const twelve = lastMonths(12);

  return (
    <>
      <PageHeader title="Growth" description="New products, customers and orders per month." />
      {isError ? (
        <ErrorCard />
      ) : isLoading || !charts ? (
        <div className="space-y-6">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <ChartCard
            title="New products and customers"
            description="Last 6 months"
            legend={["Products", "Customers"]}
            table={{
              headers: ["Month", "Products", "Customers"],
              rows: six.map((m, i) => [m, charts.products[i], charts.users[i]]),
            }}
          >
            <BarChart
              labels={six}
              series={[
                { label: "Products", data: charts.products },
                { label: "Customers", data: charts.users },
              ]}
            />
          </ChartCard>
          <ChartCard
            title="Orders"
            description="Orders placed per month, last 12 months"
            table={{ headers: ["Month", "Orders"], rows: twelve.map((m, i) => [m, charts.orderCounts[i]]) }}
          >
            <BarChart labels={twelve} series={[{ label: "Orders", data: charts.orderCounts }]} />
          </ChartCard>
        </div>
      )}
    </>
  );
};

export default BarCharts;
