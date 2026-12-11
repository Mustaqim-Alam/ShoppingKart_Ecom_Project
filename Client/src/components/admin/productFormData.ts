export type ProductFormValues = {
  name: string;
  category: string;
  description: string;
  price: string;
  stock: string;
  /** New photos, main one first. Empty on an edit means "keep the current photos". */
  photos: File[];
};

/** The product form's values as multipart form data for POST/PUT /product. */
export const productFormData = ({ photos, ...fields }: ProductFormValues) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => formData.set(key, value));
  photos.forEach((file) => formData.append("photo", file));
  return formData;
};
