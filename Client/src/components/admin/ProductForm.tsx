import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { LuImagePlus, LuX } from "react-icons/lu";
import { imageUrl } from "../../lib/utils";
import { useCategoriesQuery } from "../../redux/api/productAPI";
import { Button } from "../ui/Button";
import { Field, Input, Textarea } from "../ui/Form";

import { ProductFormValues } from "./productFormData";

type Props = {
  initial?: {
    name: string;
    category: string;
    description?: string;
    price: number;
    stock: number;
    photo?: string;
    photos?: string[];
  };
  submitLabel: string;
  /** New products need a photo; edits keep the current ones if none are chosen. */
  requirePhoto?: boolean;
  onSubmit: (values: ProductFormValues) => Promise<void>;
};

const MAX_PHOTO_MB = 5;
const MAX_PHOTOS = 5;
const MAX_DESCRIPTION = 3000;

const ProductForm = ({ initial, submitLabel, requirePhoto, onSubmit }: Props) => {
  const { data: categoryData } = useCategoriesQuery("");
  const [values, setValues] = useState<ProductFormValues>({
    name: initial?.name ?? "",
    category: initial?.category ?? "",
    description: initial?.description ?? "",
    price: initial ? String(initial.price) : "",
    stock: initial ? String(initial.stock) : "",
    photos: [],
  });
  const current = initial?.photos?.length ? initial.photos : initial?.photo ? [initial.photo] : [];
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Object URLs of picked photos: freed when replaced, removed or on unmount
  const latest = useRef<string[]>([]);
  latest.current = previews;
  useEffect(() => () => latest.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const set = (key: "name" | "category" | "description" | "price" | "stock") =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value }));

  const pickPhotos = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (files.length === 0) return;
    if (files.length > MAX_PHOTOS) return setError(`Choose up to ${MAX_PHOTOS} photos.`);
    const bad = files.find((f) => !f.type.startsWith("image/"));
    if (bad) return setError(`${bad.name} isn't an image (use JPG, PNG or WebP).`);
    const big = files.find((f) => f.size > MAX_PHOTO_MB * 1024 * 1024);
    if (big) return setError(`${big.name} is over ${MAX_PHOTO_MB} MB.`);
    setError("");
    setValues((v) => ({ ...v, photos: files }));
    previews.forEach((url) => URL.revokeObjectURL(url));
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const removePicked = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setValues((v) => ({ ...v, photos: v.photos.filter((_, i) => i !== index) }));
    setPreviews((p) => p.filter((_, i) => i !== index));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (requirePhoto && values.photos.length === 0) return setError("Add at least one product photo.");
    if (!Number.isInteger(Number(values.price)) || Number(values.price) <= 0)
      return setError("Price must be a whole number above 0.");
    if (!Number.isInteger(Number(values.stock)) || Number(values.stock) < 0)
      return setError("Stock must be a whole number, 0 or more.");
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        ...values,
        name: values.name.trim(),
        category: values.category.trim(),
        description: values.description.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  // What the photo panel shows: picked files, otherwise the saved photos
  const shown = previews.length ? previews : current.map(imageUrl);
  const picked = previews.length > 0;

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <Field label="Product name" htmlFor="name">
          <Input id="name" value={values.name} onChange={set("name")} required maxLength={120} placeholder="e.g. Wireless Earbuds Pro" />
        </Field>
        <Field label="Category" htmlFor="category" hint="Pick an existing category or type a new one.">
          <Input id="category" list="category-options" value={values.category} onChange={set("category")} required placeholder="e.g. Electronics" />
          <datalist id="category-options">
            {categoryData?.categories.map((c) => <option key={c} value={c} />)}
          </datalist>
        </Field>
        <Field
          label="Description"
          htmlFor="description"
          hint={`What it is, what's included, key specs. ${values.description.length}/${MAX_DESCRIPTION}`}
        >
          <Textarea id="description" value={values.description} onChange={set("description")}
            rows={5} maxLength={MAX_DESCRIPTION} placeholder="e.g. True wireless earbuds with noise cancelling and 24 hours of battery." />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Price (₹)" htmlFor="price">
            <Input id="price" type="number" inputMode="numeric" min={1} step={1} value={values.price} onChange={set("price")} required />
          </Field>
          <Field label="Stock" htmlFor="stock">
            <Input id="stock" type="number" inputMode="numeric" min={0} step={1} value={values.stock} onChange={set("stock")} required />
          </Field>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end">
          <Button type="submit" loading={saving}>{submitLabel}</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-medium">Photos</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          Up to {MAX_PHOTOS}. The first is the main photo.
          {current.length > 0 && " Choosing new photos replaces the current ones."}
        </p>

        {shown.length === 0 ? (
          <label
            htmlFor="photos"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pickPhotos(e.dataTransfer.files);
            }}
            className="mt-3 flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 text-center text-sm text-zinc-500 transition hover:border-brand-400 hover:bg-brand-50/50 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:bg-brand-950/30"
          >
            <LuImagePlus className="size-8 text-zinc-400" />
            <span>
              <span className="font-medium text-brand-700 dark:text-brand-400">Upload photos</span> or drag them here
            </span>
            <span className="text-xs">JPG, PNG or WebP, up to {MAX_PHOTO_MB} MB each</span>
          </label>
        ) : (
          <div
            className="mt-3 grid grid-cols-3 gap-2"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pickPhotos(e.dataTransfer.files);
            }}
          >
            {shown.map((src, i) => (
              <div
                key={src}
                className={
                  "relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 " +
                  (i === 0 ? "col-span-3 aspect-square" : "aspect-square")
                }
              >
                <img src={src} alt={i === 0 ? "Main photo" : `Photo ${i + 1}`} className="size-full object-contain p-2" />
                {i === 0 && (
                  <span className="absolute top-2 left-2 rounded-md bg-zinc-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">Main</span>
                )}
                {picked && (
                  <button type="button" onClick={() => removePicked(i)} aria-label={`Remove photo ${i + 1}`}
                    className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-white/90 text-zinc-700 shadow hover:bg-white">
                    <LuX className="size-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        <input id="photos" type="file" accept="image/*" multiple className="sr-only" onChange={(e) => pickPhotos(e.target.files)} />
        {shown.length > 0 && (
          <label htmlFor="photos" className="mt-3 block cursor-pointer text-center text-sm font-medium text-brand-700 hover:underline dark:text-brand-400">
            {picked ? "Choose different photos" : "Replace photos"}
          </label>
        )}
      </div>
    </form>
  );
};

export default ProductForm;
