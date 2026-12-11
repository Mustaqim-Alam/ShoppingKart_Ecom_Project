import { LuShoppingCart } from "react-icons/lu";
import { Link } from "react-router-dom";
import { formatPrice } from "../lib/utils";
import ProductImage from "./ui/ProductImage";
import { Product } from "../types/types";
import { Button } from "./ui/Button";
import { Badge, Skeleton } from "./ui/Feedback";
import { Stars } from "./ui/Stars";

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export const StockBadge = ({ stock }: { stock: number }) =>
  stock < 1 ? (
    <Badge tone="danger">Out of stock</Badge>
  ) : stock <= 5 ? (
    <Badge tone="warning">Only {stock} left</Badge>
  ) : null;

const ProductCard = ({ product, onAdd }: ProductCardProps) => {
  const { _id, name, photo, price, stock, category, ratings = 0, numOfReviews = 0 } = product;
  const soldOut = stock < 1;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
      <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <ProductImage
          photo={photo}
          alt={name}
          className="p-4 mix-blend-multiply transition duration-300 group-hover:scale-105 dark:mix-blend-normal"
        />
        <div className="absolute top-3 left-3">
          <StockBadge stock={stock} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
          {category}
        </p>
        <h3 className="line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {/* The stretched link makes the whole card clickable. */}
          <Link to={`/product/${_id}`} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h3>
        {numOfReviews > 0 && (
          <p className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Stars rating={ratings} className="text-sm" />
            <span>{ratings.toFixed(1)} ({numOfReviews})</span>
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="text-lg font-semibold">{formatPrice(price)}</span>
          <Button
            size="icon"
            variant={soldOut ? "outline" : "primary"}
            disabled={soldOut}
            onClick={() => onAdd(product)}
            aria-label={`Add ${name} to cart`}
            className="relative z-10 size-9"
          >
            <LuShoppingCart className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
};

export const ProductCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
    <Skeleton className="aspect-square rounded-none" />
    <div className="space-y-2 p-4">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="mt-4 h-6 w-1/3" />
    </div>
  </div>
);

export const productGridClass =
  "grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4";

export default ProductCard;
