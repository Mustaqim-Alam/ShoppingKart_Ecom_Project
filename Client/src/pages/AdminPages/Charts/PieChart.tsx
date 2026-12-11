import { Card, ErrorCard, PageHeader, RankedBars, SegmentedBar } from "../../../components/admin/ui";
import { Skeleton } from "../../../components/ui/Feedback";
import { usePageTitle } from "../../../hooks";
import { formatPrice } from "../../../lib/utils";
import { usePieQuery } from "../../../redux/api/dashboardAPI";

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div>
    <p className="text-2xl font-semibold tabular-nums">{value.toLocaleString("en-IN")}</p>
    <p className="text-sm text-zinc-500">{label}</p>
  </div>
);

const PieCharts = () => {
  usePageTitle("Breakdown");
  const { data, isLoading, isError } = usePieQuery();
  const chart = data?.chart;

  return (
    <>
      <PageHeader title="Breakdown" description="How orders, products, revenue and customers split up." />
      {isError ? (
        <ErrorCard />
      ) : isLoading || !chart ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <Card title="Order fulfilment" description="Orders by status">
            <SegmentedBar
              segments={[
                { label: "Processing", value: chart.orderFullFilmentsStatus.processing },
                { label: "Shipped", value: chart.orderFullFilmentsStatus.shipped },
                { label: "Delivered", value: chart.orderFullFilmentsStatus.delivered },
                { label: "Cancelled", value: chart.orderFullFilmentsStatus.cancelled ?? 0 },
              ]}
            />
          </Card>

          <Card title="Revenue split" description="Where order revenue goes (marketing is estimated at 30%)">
            <SegmentedBar
              format={formatPrice}
              segments={[
                { label: "Net margin", value: chart.revenueDistibution.netMargin },
                { label: "Marketing", value: chart.revenueDistibution.marketingCost },
                { label: "Tax", value: chart.revenueDistibution.brunt },
                { label: "Shipping", value: chart.revenueDistibution.productCost },
                { label: "Discounts", value: chart.revenueDistibution.discount },
              ]}
            />
          </Card>

          <Card title="Products by category" description="Share of the catalogue">
            <RankedBars
              items={chart.categoriesCount.map((c) => {
                const [label, value] = Object.entries(c)[0];
                return { label, value };
              })}
            />
          </Card>

          <Card title="Customers by age">
            <RankedBars
              format={(n) => n.toLocaleString("en-IN")}
              items={[
                { label: "Under 20", value: chart.userAgeGroup.teen },
                { label: "20 to 39", value: chart.userAgeGroup.adult },
                { label: "40 and over", value: chart.userAgeGroup.old },
              ]}
            />
          </Card>

          <Card title="Stock">
            <div className="grid grid-cols-2 gap-4">
              <Stat label="Products in stock" value={chart.stockAvailablity.inStock} />
              <Stat label="Out of stock" value={chart.stockAvailablity.productOutOfStock} />
            </div>
          </Card>

          <Card title="Accounts">
            <div className="grid grid-cols-2 gap-4">
              <Stat label="Customers" value={chart.adminUSer.user} />
              <Stat label="Admins" value={chart.adminUSer.admin} />
            </div>
          </Card>
        </div>
      )}
    </>
  );
};

export default PieCharts;
