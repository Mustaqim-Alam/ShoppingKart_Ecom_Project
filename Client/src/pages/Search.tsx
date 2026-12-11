import { useEffect, useState } from "react";
import {
  LuChevronLeft,
  LuChevronRight,
  LuSearch,
  LuSearchX,
  LuSlidersHorizontal,
  LuX,
} from "react-icons/lu";
import { useSearchParams } from "react-router-dom";
import ProductCard, { ProductCardSkeleton, productGridClass } from "../components/ProductCard";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/Feedback";
import { Input, Select } from "../components/ui/Form";
import { useDebounce, usePageTitle } from "../hooks";
import { useAddToCart } from "../hooks/useAddToCart";
import { cn, formatPrice } from "../lib/utils";
import { useCategoriesQuery, useSearchProductsQuery } from "../redux/api/productAPI";
import { CustomError } from "../types/apiTypes";

const PRICE_CAP = 200000;

const sortOptions = [
  { value: "", label: "Newest" },
  { value: "rating", label: "Top rated" },
  { value: "asc", label: "Price: low to high" },
  { value: "dsc", label: "Price: high to low" },
];

const Search = () => {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "";
  const maxPrice = Number(params.get("price")) || 0; // 0 = any price
  const page = Math.max(1, Number(params.get("page")) || 1);

  usePageTitle(q ? `Results for "${q}"` : category ? `Shop ${category}` : "Shop");

  /** Update one filter in the URL; any change other than the page goes back to page 1. */
  const setParam = (key: string, value: string | number) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === "" || value === 0) next.delete(key);
        else next.set(key, String(value));
        if (key !== "page") next.delete("page");
        return next;
      },
      { replace: key !== "page" }
    );
  };

  // The search box updates the URL once typing pauses.
  const [searchText, setSearchText] = useState(q);
  const debounced = useDebounce(searchText);
  useEffect(() => {
    setSearchText(q);
  }, [q]);
  useEffect(() => {
    if (debounced !== q) setParam("q", debounced.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // The price slider updates the URL once dragging pauses.
  const [priceDraft, setPriceDraft] = useState(maxPrice || PRICE_CAP);
  const debouncedPrice = useDebounce(priceDraft, 300);
  useEffect(() => {
    setPriceDraft(maxPrice || PRICE_CAP);
  }, [maxPrice]);
  useEffect(() => {
    const value = debouncedPrice >= PRICE_CAP ? 0 : debouncedPrice;
    if (value !== maxPrice) setParam("price", value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedPrice]);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: categoryData } = useCategoriesQuery("");
  const { data, isLoading, isFetching, isError, error } = useSearchProductsQuery({
    search: q,
    sort,
    price: maxPrice,
    category,
    page,
  });
  const addToCart = useAddToCart();

  const totalPages = data?.totalPages ?? 0;
  const products = data?.products ?? [];
  const activeFilters = [
    q && { key: "q", label: `"${q}"` },
    category && { key: "category", label: category },
    maxPrice && { key: "price", label: `Under ${formatPrice(maxPrice)}` },
  ].filter(Boolean) as { key: string; label: string }[];

  const filters = (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Category</h3>
        <ul className="space-y-1">
          {["", ...(categoryData?.categories ?? [])].map((c) => (
            <li key={c || "all"}>
              <button
                onClick={() => setParam("category", c)}
                className={cn(
                  "w-full rounded-lg px-3 py-2 text-left text-sm capitalize transition",
                  category === c
                    ? "bg-brand-50 font-medium text-brand-800 dark:bg-brand-950 dark:text-brand-200"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                )}
                aria-pressed={category === c}
              >
                {c || "All categories"}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Max price</h3>
          <span className="text-sm text-zinc-500">
            {priceDraft >= PRICE_CAP ? "Any" : formatPrice(priceDraft)}
          </span>
        </div>
        <input
          type="range"
          min={1000}
          max={PRICE_CAP}
          step={1000}
          value={priceDraft}
          onChange={(e) => setPriceDraft(Number(e.target.value))}
          aria-label="Maximum price"
          className="w-full accent-brand-600"
        />
        <div className="mt-1 flex justify-between text-xs text-zinc-400">
          <span>{formatPrice(1000)}</span>
          <span>Any</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
        <div>
          <h1 className="text-3xl font-bold tracking-tight capitalize">
            {category || "All products"}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {q ? `Results for "${q}"` : "Browse the full catalogue"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <div className="relative basis-full sm:w-64 sm:basis-auto">
            <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
            <Input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search by name"
              aria-label="Search by name"
              className="pl-9"
            />
          </div>
          <Select
            value={sort}
            onChange={(e) => setParam("sort", e.target.value)}
            aria-label="Sort by"
            className="w-auto flex-1 sm:w-44 sm:flex-none"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-label="Filters"
          >
            <LuSlidersHorizontal className="size-4" />
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className={cn("lg:block", filtersOpen ? "block" : "hidden")} aria-label="Filters">
          <div className="lg:sticky lg:top-24">{filters}</div>
        </aside>

        <section aria-live="polite" aria-busy={isFetching}>
          {activeFilters.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {activeFilters.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setParam(f.key, "")}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium capitalize hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  {f.label} <LuX className="size-3" aria-label="Remove filter" />
                </button>
              ))}
              <button
                onClick={() => setParams({}, { replace: true })}
                className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-400"
              >
                Clear all
              </button>
            </div>
          )}

          {isError ? (
            <EmptyState
              icon={<LuSearchX />}
              title="Something went wrong"
              description={(error as CustomError)?.data?.message ?? "Couldn't load products."}
            />
          ) : isLoading ? (
            <div className={productGridClass}>
              {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={<LuSearchX />}
              title="No products found"
              description="Try a different search term or remove some filters."
              action={
                <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className={cn(productGridClass, "transition-opacity", isFetching && "opacity-60")}>
              {products.map((p) => (
                <ProductCard key={p._id} product={p} onAdd={addToCart} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-1" aria-label="Pagination">
              <Button
                variant="ghost"
                size="sm"
                disabled={page <= 1}
                onClick={() => setParam("page", page - 1)}
              >
                <LuChevronLeft className="size-4" /> Prev
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <Button
                  key={n}
                  size="sm"
                  variant={n === page ? "primary" : "ghost"}
                  onClick={() => setParam("page", n)}
                  aria-current={n === page ? "page" : undefined}
                  className="w-9 px-0"
                >
                  {n}
                </Button>
              ))}
              <Button
                variant="ghost"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setParam("page", page + 1)}
              >
                Next <LuChevronRight className="size-4" />
              </Button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
};

export default Search;
