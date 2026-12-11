import { useState } from "react";
import { LuImageOff } from "react-icons/lu";
import { cn, imageUrl } from "../../lib/utils";

type Props = {
  photo: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
};

/** A product photo from the API, with a neutral placeholder when the file is missing. */
const ProductImage = ({ photo, alt, className, loading = "lazy" }: Props) => {
  const [failed, setFailed] = useState(!photo);

  if (failed)
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "grid size-full place-items-center bg-zinc-100 text-zinc-300 dark:bg-zinc-800 dark:text-zinc-600",
          className
        )}
      >
        <LuImageOff className="size-1/4 max-h-10 max-w-10" />
      </div>
    );

  return (
    <img
      src={imageUrl(photo)}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={cn("size-full object-contain", className)}
    />
  );
};

export default ProductImage;
