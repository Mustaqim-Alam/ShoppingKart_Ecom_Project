import { useState } from "react";
import {
  LuChevronRight,
  LuMinus,
  LuPackage,
  LuPackageX,
  LuPlus,
  LuShieldCheck,
  LuShoppingCart,
  LuTruck,
} from "react-icons/lu";
import { useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { StockBadge } from "../components/ProductCard";
import Reviews from "../components/Reviews";
import { Stars } from "../components/ui/Stars";
import { Button, ButtonLink } from "../components/ui/Button";
import { Badge, EmptyState, Skeleton } from "../components/ui/Feedback";
import { usePageTitle } from "../hooks";
import { useAddToCart } from "../hooks/useAddToCart";
import ProductImage from "../components/ui/ProductImage";
import { cn, formatPrice, FREE_SHIPPING_THRESHOLD } from "../lib/utils";
import { useProductDetailsQuery } from "../redux/api/productAPI";
import { cartReducerInitialState } from "../types/reducerTypes";

const ProductDetails = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useProductDetailsQuery(id);
  const product = data?.product;
  usePageTitle(product?.name);

  const addToCart = useAddToCart();
  const inCart = useSelector(
    (state: { cartReducer: cartReducerInitialState }) =>
      state.cartReducer.cartItems.find((i) => i.productId === id)?.quantity ?? 0
  );
  const [quantity, setQuantity] = useState(1);
  const [photoIndex, setPhotoIndex] = useState(0);

  if (isLoading)
    return (
      <div className="container-page grid gap-10 py-12 lg:grid-cols-2">
        <Skeleton className="aspect-square rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="mt-8 h-12 w-full" />
        </div>
      </div>
    );

  if (isError || !product)
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<LuPackageX />}
          title="Product not found"
          description="This product may have been removed or the link is wrong."
          action={<ButtonLink to="/search">Browse products</ButtonLink>}
        />
      </div>
    );

  const photos = product.photos?.length ? product.photos : [product.photo];
  const reviewCount = product.numOfReviews ?? 0;
  const available = Math.max(0, product.stock - inCart);
  const soldOut = product.stock < 1;

  const add = () => {
    if (addToCart(product, quantity)) setQuantity(1);
  };
  const buyNow = () => {
    if (inCart > 0 || addToCart(product, quantity)) navigate("/cart");
  };

  return (
    <div className="container-page py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1.5 text-sm text-zinc-500">
        <Link to="/" className="hover:text-zinc-900 dark:hover:text-white">Home</Link>
        <LuChevronRight className="size-3.5" />
        <Link
          to={`/search?category=${encodeURIComponent(product.category)}`}
          className="capitalize hover:text-zinc-900 dark:hover:text-white"
        >
          {product.category}
        </Link>
        <LuChevronRight className="size-3.5" />
        <span className="truncate text-zinc-900 dark:text-zinc-100">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <ProductImage photo={photos[photoIndex] ?? product.photo} alt={product.name} loading="eager" className="p-10 mix-blend-multiply dark:mix-blend-normal" />
          </div>
          {photos.length > 1 && (
            <div className="flex gap-3" role="group" aria-label="Product photos">
              {photos.map((photo, i) => (
                <button
                  key={photo}
                  onClick={() => setPhotoIndex(i)}
                  aria-label={`Photo ${i + 1} of ${photos.length}`}
                  aria-pressed={i === photoIndex}
                  className={cn(
                    "size-20 overflow-hidden rounded-xl border-2 bg-zinc-50 transition dark:bg-zinc-900",
                    i === photoIndex ? "border-brand-600" : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <ProductImage photo={photo} alt="" className="p-2" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <Badge tone="brand" className="self-start capitalize">{product.category}</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {product.name}
          </h1>
          <a href="#reviews" className="mt-3 inline-flex items-center gap-2 self-start text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
            {reviewCount > 0 ? (
              <>
                <Stars rating={product.ratings ?? 0} />
                <span className="font-medium">{(product.ratings ?? 0).toFixed(1)}</span>
                <span className="underline-offset-2 hover:underline">({reviewCount} review{reviewCount === 1 ? "" : "s"})</span>
              </>
            ) : (
              <span className="underline-offset-2 hover:underline">No reviews yet</span>
            )}
          </a>
          <p className="mt-4 text-3xl font-semibold">{formatPrice(product.price)}</p>
          <p className="mt-1 text-sm text-zinc-500">18% GST added at checkout</p>

          {product.description && (
            <p className="mt-6 leading-relaxed text-zinc-700 dark:text-zinc-300">{product.description}</p>
          )}

          <div className="mt-6 flex items-center gap-3">
            {soldOut ? (
              <StockBadge stock={0} />
            ) : product.stock <= 5 ? (
              <StockBadge stock={product.stock} />
            ) : (
              <Badge tone="success">In stock</Badge>
            )}
            {inCart > 0 && (
              <span className="text-sm text-zinc-500">{inCart} already in your cart</span>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex h-12 items-center rounded-lg border border-zinc-300 dark:border-zinc-700">
              <button
                className="grid h-full w-11 place-items-center disabled:opacity-40"
                onClick={() => setQuantity((q) => q - 1)}
                disabled={quantity <= 1 || soldOut}
                aria-label="Decrease quantity"
              >
                <LuMinus className="size-4" />
              </button>
              <span className="w-10 text-center font-medium" aria-live="polite">{quantity}</span>
              <button
                className="grid h-full w-11 place-items-center disabled:opacity-40"
                onClick={() => setQuantity((q) => q + 1)}
                disabled={quantity >= available}
                aria-label="Increase quantity"
              >
                <LuPlus className="size-4" />
              </button>
            </div>
            <Button size="lg" onClick={add} disabled={available < 1} className="flex-1">
              <LuShoppingCart className="size-5" /> Add to cart
            </Button>
            <Button size="lg" variant="secondary" onClick={buyNow} disabled={soldOut} className="flex-1">
              Buy now
            </Button>
          </div>

          <ul className="mt-10 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {[
              { icon: LuTruck, title: "Free delivery", text: `On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` },
              { icon: LuShieldCheck, title: "Secure checkout", text: "Pay by card with Stripe, or cash on delivery" },
              { icon: LuPackage, title: "Track your order", text: "Follow it from processing to delivery in My orders" },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4 p-4">
                <Icon className="size-5 shrink-0 text-brand-600" />
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-sm text-zinc-500">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Reviews product={product} />
    </div>
  );
};

export default ProductDetails;
