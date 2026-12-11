import { useMemo } from "react";
import { LuPencil, LuPlus } from "react-icons/lu";
import { Link } from "react-router-dom";
import { Column } from "react-table";
import DataTable from "../../components/admin/DataTable";
import { ErrorCard, PageHeader } from "../../components/admin/ui";
import { ButtonLink } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Feedback";
import ProductImage from "../../components/ui/ProductImage";
import { usePageTitle } from "../../hooks";
import { formatPrice } from "../../lib/utils";
import { useAllProductsQuery } from "../../redux/api/productAPI";

type Row = { _id: string; name: string; photo: string; category: string; price: number; stock: number };

const columns: Column<Row>[] = [
  {
    Header: "Product",
    accessor: "name",
    Cell: ({ row }: { row: { original: Row } }) => (
      <div className="flex items-center gap-3">
        <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
          <ProductImage photo={row.original.photo} alt="" className="p-1" />
        </div>
        <span className="max-w-64 truncate font-medium">{row.original.name}</span>
      </div>
    ),
  },
  { Header: "Category", accessor: "category", Cell: ({ value }: { value: string }) => <span className="capitalize">{value}</span> },
  { Header: "Price", accessor: "price", Cell: ({ value }: { value: number }) => formatPrice(value) },
  {
    Header: "Stock",
    accessor: "stock",
    Cell: ({ value }: { value: number }) =>
      value < 1 ? (
        <Badge tone="danger">Out of stock</Badge>
      ) : value <= 5 ? (
        <Badge tone="warning">{value} left</Badge>
      ) : (
        <Badge tone="success">{value} in stock</Badge>
      ),
  },
  {
    Header: "",
    id: "actions",
    disableSortBy: true,
    accessor: "_id",
    Cell: ({ value }: { value: string }) => (
      <Link
        to={`/admin/product/${value}`}
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950"
      >
        <LuPencil className="size-3.5" /> Edit
      </Link>
    ),
  },
];

const Product = () => {
  usePageTitle("Products");
  const { data, isLoading, isError } = useAllProductsQuery("");
  const rows = useMemo(() => (data?.adminProducts ?? []) as Row[], [data]);

  return (
    <>
      <PageHeader
        title="Products"
        description={data ? `${rows.length} products in the catalogue` : "Your catalogue"}
        actions={
          <ButtonLink to="/admin/product/new">
            <LuPlus className="size-4" /> Add product
          </ButtonLink>
        }
      />
      {isError ? (
        <ErrorCard />
      ) : (
        <DataTable<Row>
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search products"
          empty="No products yet. Add your first one."
        />
      )}
    </>
  );
};

export default Product;
