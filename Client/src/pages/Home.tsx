import { FormEvent, ReactNode, useState } from "react";
import {
  LuArrowRight,
  LuArrowUpRight,
  LuBadgeCheck,
  LuRotateCcw,
  LuSearch,
  LuShoppingCart,
  LuTag,
  LuTruck,
  LuWallet,
} from "react-icons/lu";
import { Link, useNavigate } from "react-router-dom";
import ProductCard, { ProductCardSkeleton, productGridClass } from "../components/ProductCard";
import { Button, ButtonLink } from "../components/ui/Button";
import { Badge, EmptyState, Skeleton } from "../components/ui/Feedback";
import ProductImage from "../components/ui/ProductImage";
import { Stars } from "../components/ui/Stars";
import { usePageTitle } from "../hooks";
import { useAddToCart } from "../hooks/useAddToCart";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "../lib/utils";
import {
  useCategorySummaryQuery,
  useLatestProductsQuery,
  useRecentReviewsQuery,
  useSearchProductsQuery,
} from "../redux/api/productAPI";
import { RecentReview } from "../types/apiTypes";
import { Product } from "../types/types";

const BUDGET_PRICE = 999;

const perks = [
  { icon: LuTruck, title: "Free delivery", text: `On orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` },
  { icon: LuWallet, title: "Pay your way", text: "Card or cash on delivery" },
  { icon: LuRotateCcw, title: "Easy cancellation", text: "Free until it ships" },
  { icon: LuBadgeCheck, title: "Honest reviews", text: "Verified buyers are marked" },
];

const SectionHeader = ({
  title,
  subtitle,
  to,
  linkLabel = "View all",
}: {
  title: string;
  subtitle?: string;
  to?: string;
  linkLabel?: string;
}) => (
  <div className="flex items-end justify-between gap-4">
    <div>
      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-1.5 text-zinc-500">{subtitle}</p>}
    </div>
    {to && (
      <Link
        to={to}
        className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-700 hover:underline dark:text-brand-400"
      >
        {linkLabel} <LuArrowRight className="size-4" />
      </Link>
    )}
  </div>
);

const Section = ({ id, className = "", children }: { id?: string; className?: string; children: ReactNode }) => (
  <section id={id} className={`container-page mt-16 scroll-mt-24 lg:mt-24 ${className}`}>
    {children}
  </section>
);

/* ------------------------------------------------------------------ Hero */

const HeroSearch = ({ categories }: { categories: string[] }) => {
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
  };

  return (
    <>
      <form role="search" onSubmit={submit} className="mt-8 flex max-w-lg items-center gap-2 rounded-2xl bg-white p-1.5 shadow-xl shadow-black/20 dark:bg-zinc-900">
        <label htmlFor="hero-search" className="sr-only">Search products</label>
        <LuSearch className="ml-3 size-5 shrink-0 text-zinc-400" aria-hidden="true" />
        <input
          id="hero-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products"
          className="h-11 min-w-0 flex-1 bg-transparent text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
        />
        <Button type="submit" size="lg" className="h-11 rounded-xl px-5">Search</Button>
      </form>

      {categories.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-brand-100/70">Popular:</span>
          {categories.slice(0, 4).map((c) => (
            <Link
              key={c}
              to={`/search?category=${encodeURIComponent(c)}`}
              className="rounded-full bg-white/10 px-3 py-1 text-white capitalize ring-1 ring-white/15 transition hover:bg-white/20"
            >
              {c}
            </Link>
          ))}
        </div>
      )}
    </>
  );
};

/** The big product card on the right of the hero. */
const Spotlight = ({ product, label, onAdd }: { product: Product; label: string; onAdd: (p: Product) => void }) => {
  const { _id, name, photo, price, category, stock, ratings = 0, numOfReviews = 0 } = product;
  return (
    <article className="relative rounded-3xl bg-white p-4 text-zinc-900 shadow-2xl shadow-black/30 sm:p-5 dark:bg-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-2">
        <Badge tone="brand">{label}</Badge>
        <span className="text-xs font-medium tracking-wide text-zinc-500 uppercase">{category}</span>
      </div>
      <Link to={`/product/${_id}`} className="mt-4 block aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800">
        <ProductImage photo={photo} alt={name} loading="eager" className="p-6 mix-blend-multiply transition duration-300 hover:scale-105 dark:mix-blend-normal" />
      </Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">
            <Link to={`/product/${_id}`} className="hover:underline">{name}</Link>
          </h2>
          {numOfReviews > 0 ? (
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-zinc-500">
              <Stars rating={ratings} /> {ratings.toFixed(1)} ({numOfReviews})
            </p>
          ) : (
            <p className="mt-0.5 text-sm text-zinc-500">{stock > 5 ? "In stock" : `Only ${stock} left`}</p>
          )}
        </div>
        <p className="text-2xl font-bold tracking-tight">{formatPrice(price)}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button onClick={() => onAdd(product)}>
          <LuShoppingCart className="size-4" /> Add to cart
        </Button>
        <ButtonLink to={`/product/${_id}`} variant="outline">View details</ButtonLink>
      </div>
    </article>
  );
};

/** Small floating card beside the spotlight (large screens only). */
const MiniCard = ({ product, className }: { product: Product; className: string }) => (
  <Link
    to={`/product/${product._id}`}
    className={`absolute hidden w-60 items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 text-zinc-900 shadow-xl shadow-black/25 ring-1 ring-black/5 transition hover:-translate-y-0.5 xl:flex dark:bg-zinc-900 dark:text-zinc-100 dark:ring-white/10 ${className}`}
  >
    <span className="size-14 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
      <ProductImage photo={product.photo} alt="" className="p-1.5 mix-blend-multiply dark:mix-blend-normal" />
    </span>
    <span className="min-w-0">
      <span className="block text-[11px] font-semibold tracking-wide text-brand-700 uppercase dark:text-brand-400">Just in</span>
      <span className="block truncate text-sm font-medium">{product.name}</span>
      <span className="block text-sm text-zinc-500">{formatPrice(product.price)}</span>
    </span>
  </Link>
);

/* -------------------------------------------------------------- Reviews */

const ReviewCard = ({ review }: { review: RecentReview }) => (
  <figure className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
    <Stars rating={review.rating} />
    <blockquote className="mt-4 line-clamp-5 flex-1 leading-relaxed text-pretty text-zinc-700 dark:text-zinc-300">
      “{review.comment}”
    </blockquote>
    <figcaption className="mt-6 flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 text-sm font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-100">
        {review.user?.photo ? (
          <img src={review.user.photo} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          (review.user?.name?.[0] ?? "?").toUpperCase()
        )}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-medium">
          {review.user?.name ?? "Former customer"}
          {review.verified && <LuBadgeCheck className="size-4 text-emerald-600" aria-label="Verified purchase" />}
        </span>
        {review.product && (
          <Link to={`/product/${review.product._id}`} className="block truncate text-sm text-zinc-500 hover:text-brand-700 hover:underline dark:hover:text-brand-400">
            on {review.product.name}
          </Link>
        )}
      </span>
    </figcaption>
  </figure>
);

/* ----------------------------------------------------------------- Page */

const Home = () => {
  usePageTitle();
  const addToCart = useAddToCart();
  const latest = useLatestProductsQuery("");
  const summary = useCategorySummaryQuery();
  const topRated = useSearchProductsQuery({ search: "", sort: "rating", page: 1, price: 0, category: "" });
  const { data: reviewData } = useRecentReviewsQuery();

  const products = latest.data?.products ?? [];
  const categories = summary.data?.categories ?? [];
  const productCount = categories.reduce((n, c) => n + c.count, 0);
  const rated = (topRated.data?.products ?? []).filter((p) => (p.numOfReviews ?? 0) > 0).slice(0, 4);
  const budget = products.filter((p) => p.price <= BUDGET_PRICE).slice(0, 3);
  const reviews = (reviewData?.reviews ?? []).slice(0, 6);

  // Spotlight: the best-rated product in stock, otherwise the newest one in stock
  const spotlight = rated.find((p) => p.stock > 0) ?? products.find((p) => p.stock > 0);
  const fromRated = !!spotlight && rated.includes(spotlight);
  const mini = products.filter((p) => p._id !== spotlight?._id && p.stock > 0).slice(0, 1);

  return (
    <>
      {/* Hero */}
      <section className="container-page pt-4 sm:pt-6">
        <div className="relative isolate overflow-hidden rounded-3xl bg-brand-950 px-6 py-12 text-white ring-1 ring-white/10 sm:px-10 sm:py-14 lg:px-14 lg:py-20">
          <div aria-hidden="true" className="absolute -top-48 -right-40 -z-10 size-[40rem] rounded-full bg-brand-500/25 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-56 -left-32 -z-10 size-[30rem] rounded-full bg-brand-400/10 blur-3xl" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_65%)]"
          />

          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-100 ring-1 ring-white/15">
                <span className="size-1.5 rounded-full bg-brand-300" />
                Free delivery on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}
              </p>
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Everything you need, <span className="text-brand-300">delivered.</span>
              </h1>
              <p className="mt-5 max-w-lg text-lg text-pretty text-brand-100/80">
                Laptops, phones, fashion, home and more. Check live stock, read real reviews and
                pay by card or cash on delivery.
              </p>

              <HeroSearch categories={categories.map((c) => c.category)} />

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
                {[
                  [summary.isLoading ? "–" : `${productCount}`, "Products"],
                  [summary.isLoading ? "–" : `${categories.length}`, "Categories"],
                  ["₹0", `Delivery over ${formatPrice(FREE_SHIPPING_THRESHOLD)}`],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    <dd className="text-2xl font-bold tracking-tight sm:text-3xl">{value}</dd>
                    <dd className="mt-0.5 text-xs text-brand-100/70 sm:text-sm">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:mr-0">
              {latest.isLoading ? (
                <Skeleton className="aspect-[4/5] rounded-3xl bg-white/10 dark:bg-white/10" />
              ) : spotlight ? (
                <>
                  <Spotlight product={spotlight} label={fromRated ? "Top rated" : "New arrival"} onAdd={addToCart} />
                  {mini.map((p) => (
                    <MiniCard key={p._id} product={p} className="top-20 -left-24" />
                  ))}
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="container-page mt-6" aria-label="Why shop with us">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 lg:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-800">
          {perks.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col gap-3 bg-white p-4 sm:flex-row sm:items-center sm:p-5 dark:bg-zinc-950">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-zinc-500 sm:text-sm">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Categories */}
      <Section id="categories">
        <SectionHeader title="Shop by category" subtitle="Find what you need, faster" to="/search" linkLabel="All products" />
        <div className="-mx-4 mt-8 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
          {summary.isLoading
            ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-48 w-40 shrink-0 rounded-2xl sm:w-auto" />)
            : categories.map(({ category, count, photo }) => (
                <Link
                  key={category}
                  to={`/search?category=${encodeURIComponent(category)}`}
                  className="group flex w-40 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg sm:w-auto dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-brand-800"
                >
                  <span className="block aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <ProductImage photo={photo} alt="" className="p-4 mix-blend-multiply transition duration-300 group-hover:scale-105 dark:mix-blend-normal" />
                  </span>
                  <span className="flex items-center justify-between gap-2 px-4 py-3">
                    <span className="min-w-0">
                      <span className="block truncate font-medium capitalize">{category}</span>
                      <span className="block text-xs text-zinc-500">{count} item{count === 1 ? "" : "s"}</span>
                    </span>
                    <LuArrowUpRight className="size-4 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" />
                  </span>
                </Link>
              ))}
        </div>
      </Section>

      {/* Top rated (only once there are reviews) */}
      {rated.length > 0 && (
        <Section>
          <SectionHeader title="Top rated" subtitle="Loved by the people who bought them" to="/search?sort=rating" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {rated.map((p) => <ProductCard key={p._id} product={p} onAdd={addToCart} />)}
          </div>
        </Section>
      )}

      {/* Promotions */}
      <Section className="grid gap-4 lg:grid-cols-2">
        <Link
          to={`/search?price=${BUDGET_PRICE}`}
          className="group relative flex min-h-56 items-center justify-between gap-6 overflow-hidden rounded-3xl bg-amber-50 p-8 ring-1 ring-amber-200/60 transition hover:ring-amber-300 dark:bg-amber-950/30 dark:ring-amber-900/50"
        >
          <span className="max-w-xs">
            <span className="text-xs font-semibold tracking-wider text-amber-800 uppercase dark:text-amber-300">Budget picks</span>
            <span className="mt-2 block text-2xl font-bold tracking-tight sm:text-3xl">Great finds under {formatPrice(BUDGET_PRICE)}</span>
            <span className="mt-2 block text-sm text-zinc-600 dark:text-zinc-400">Everyday essentials that leave room in your budget.</span>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-amber-900 dark:text-amber-200">
              Shop the deals <LuArrowRight className="size-4 transition group-hover:translate-x-1" />
            </span>
          </span>
          {budget.length > 0 && (
            <span className="relative hidden h-40 w-44 shrink-0 sm:block" aria-hidden="true">
              {budget.map((p, i) => (
                <span
                  key={p._id}
                  className={`absolute size-24 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5 transition duration-300 dark:bg-zinc-900 ${
                    ["top-0 left-0 -rotate-6 group-hover:-rotate-12", "top-6 right-0 rotate-6 group-hover:rotate-12", "bottom-0 left-10 z-10 group-hover:-translate-y-1"][i]
                  }`}
                >
                  <ProductImage photo={p.photo} alt="" className="p-2 mix-blend-multiply dark:mix-blend-normal" />
                </span>
              ))}
            </span>
          )}
        </Link>

        <Link
          to="/search"
          className="group relative flex min-h-56 items-center justify-between gap-6 overflow-hidden rounded-3xl bg-zinc-900 p-8 text-white ring-1 ring-zinc-900 transition hover:ring-zinc-700 dark:bg-zinc-900 dark:ring-zinc-800"
        >
          <span className="max-w-xs">
            <span className="text-xs font-semibold tracking-wider text-brand-300 uppercase">Free delivery</span>
            <span className="mt-2 block text-2xl font-bold tracking-tight sm:text-3xl">
              Spend {formatPrice(FREE_SHIPPING_THRESHOLD)}, ship for free
            </span>
            <span className="mt-2 block text-sm text-zinc-400">
              Mix and match anything in the store. Delivery is on us once your cart passes {formatPrice(FREE_SHIPPING_THRESHOLD)}.
            </span>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-300">
              Start shopping <LuArrowRight className="size-4 transition group-hover:translate-x-1" />
            </span>
          </span>
          <span className="relative hidden size-36 shrink-0 place-items-center sm:grid" aria-hidden="true">
            <span className="absolute inset-0 rounded-full bg-brand-500/20 blur-2xl" />
            <span className="relative grid size-28 place-items-center rounded-full bg-brand-600 shadow-lg shadow-brand-900/50 ring-8 ring-brand-500/20 transition duration-300 group-hover:scale-105">
              <LuTruck className="size-12" />
            </span>
          </span>
        </Link>
      </Section>

      {/* Latest products */}
      <Section>
        <SectionHeader title="Latest arrivals" subtitle="Fresh additions to the store" to="/search" />
        <div className="mt-8">
          {latest.isError ? (
            <EmptyState
              icon={<LuTag />}
              title="Couldn't load products"
              description="The store is having trouble reaching the server. Please try again in a moment."
            />
          ) : (
            <div className={productGridClass}>
              {latest.isLoading
                ? Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)
                : products.slice(0, 8).map((p) => <ProductCard key={p._id} product={p} onAdd={addToCart} />)}
            </div>
          )}
        </div>
      </Section>

      {/* Reviews (only once there are some) */}
      {reviews.length > 0 && (
        <Section>
          <SectionHeader title="What shoppers say" subtitle="Recent reviews from our customers" />
          <div className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
          </div>
        </Section>
      )}

      <div className="h-16 lg:h-24" />
    </>
  );
};

export default Home;
