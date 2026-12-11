import { LuArrowLeft } from "react-icons/lu";
import { Link, useNavigate } from "react-router-dom";
import { resToast } from "../../../../Utils/features";
import ProductForm from "../../../components/admin/ProductForm";
import { productFormData, ProductFormValues } from "../../../components/admin/productFormData";
import { PageHeader } from "../../../components/admin/ui";
import { usePageTitle } from "../../../hooks";
import { useNewProductMutation } from "../../../redux/api/productAPI";

const AddNewProducts = () => {
  usePageTitle("Add product");
  const [newProduct] = useNewProductMutation();
  const navigate = useNavigate();

  const create = async (values: ProductFormValues) => {
    const formData = productFormData(values);
    resToast(await newProduct({ formData }), navigate, "/admin/product");
  };

  return (
    <>
      <Link to="/admin/product" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
        <LuArrowLeft className="size-4" /> Products
      </Link>
      <PageHeader title="Add product" description="It appears in the store as soon as you save it." />
      <ProductForm submitLabel="Create product" requirePhoto onSubmit={create} />
    </>
  );
};

export default AddNewProducts;
