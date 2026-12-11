import { LuArrowLeft, LuExternalLink, LuTrash2 } from "react-icons/lu";
import { Link, useNavigate, useParams } from "react-router-dom";
import { resToast } from "../../../../Utils/features";
import ProductForm from "../../../components/admin/ProductForm";
import { productFormData, ProductFormValues } from "../../../components/admin/productFormData";
import { Card, PageHeader } from "../../../components/admin/ui";
import { Button, ButtonLink } from "../../../components/ui/Button";
import { EmptyState, Skeleton } from "../../../components/ui/Feedback";
import { usePageTitle } from "../../../hooks";
import {
  useDeleteProductMutation,
  useProductDetailsQuery,
  useUpdateProductMutation,
} from "../../../redux/api/productAPI";

const ProductManagement = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useProductDetailsQuery(id);
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();
  const product = data?.product;
  usePageTitle(product ? `Edit ${product.name}` : "Edit product");

  const save = async (values: ProductFormValues) => {
    const formData = productFormData(values);
    resToast(await updateProduct({ productId: id, formData }), navigate, "/admin/product");
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${product?.name}"? This can't be undone.`)) return;
    resToast(await deleteProduct({ productId: id }), navigate, "/admin/product");
  };

  return (
    <>
      <Link to="/admin/product" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
        <LuArrowLeft className="size-4" /> Products
      </Link>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : isError || !product ? (
        <EmptyState
          icon={<LuTrash2 />}
          title="Product not found"
          description="It may have been deleted."
          action={<ButtonLink to="/admin/product">Back to products</ButtonLink>}
        />
      ) : (
        <>
          <PageHeader
            title={product.name}
            description={`ID ${product._id}`}
            actions={
              <ButtonLink to={`/product/${product._id}`} target="_blank" variant="outline" size="sm">
                View in store <LuExternalLink className="size-3.5" />
              </ButtonLink>
            }
          />
          <ProductForm key={product._id} initial={product} submitLabel="Save changes" onSubmit={save} />

          <Card title="Delete product" description="Removes it from the store. Past orders keep their copy of the item." className="mt-6 border-red-200 dark:border-red-900/50">
            <Button variant="danger" size="sm" onClick={remove} loading={deleting}>
              <LuTrash2 className="size-4" /> Delete product
            </Button>
          </Card>
        </>
      )}
    </>
  );
};

export default ProductManagement;
