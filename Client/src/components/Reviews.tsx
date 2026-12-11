import { FormEvent, useState } from "react";
import { LuBadgeCheck, LuMessageSquare, LuPencil, LuTrash2 } from "react-icons/lu";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { resToast } from "../../Utils/features";
import { formatDate } from "../lib/utils";
import {
  useDeleteReviewMutation,
  useProductReviewsQuery,
  useUpsertReviewMutation,
} from "../redux/api/productAPI";
import { userReducerInitialState } from "../types/reducerTypes";
import { Product, Review } from "../types/types";
import { Button, ButtonLink } from "./ui/Button";
import { Badge, Skeleton } from "./ui/Feedback";
import { Textarea } from "./ui/Form";
import { StarInput, Stars } from "./ui/Stars";

const MAX_COMMENT = 1000;

const Avatar = ({ user }: { user: Review["user"] }) => (
  <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 text-sm font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-100">
    {user?.photo ? (
      <img src={user.photo} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
    ) : (
      (user?.name?.[0] ?? "?").toUpperCase()
    )}
  </span>
);

const ReviewForm = ({
  productId,
  existing,
  onDone,
}: {
  productId: string;
  existing?: Review;
  onDone: () => void;
}) => {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [error, setError] = useState("");
  const [upsert, { isLoading }] = useUpsertReviewMutation();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rating) return setError("Choose a star rating first.");
    const res = await upsert({ productId, rating, comment: comment.trim() });
    resToast(res, null, "");
    if ("data" in res) onDone();
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <StarInput value={rating} onChange={(v) => { setRating(v); setError(""); }} />
      <div>
        <label htmlFor="review-comment" className="sr-only">Your review</label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={MAX_COMMENT}
          placeholder="What did you like or dislike? How are you using it?"
          rows={4}
        />
        <p className="mt-1 text-right text-xs text-zinc-400">{comment.length}/{MAX_COMMENT}</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" loading={isLoading}>{existing ? "Update review" : "Post review"}</Button>
        {existing && <Button variant="ghost" onClick={onDone}>Cancel</Button>}
      </div>
    </form>
  );
};

/** Rating summary, breakdown, your own review (write / edit / delete) and the list. */
const Reviews = ({ product }: { product: Product }) => {
  const location = useLocation();
  const user = useSelector((s: { userReducer: userReducerInitialState }) => s.userReducer.user);
  const { data, isLoading } = useProductReviewsQuery(product._id);
  const [deleteReview, { isLoading: deleting }] = useDeleteReviewMutation();
  const [editing, setEditing] = useState(false);

  const reviews = data?.reviews ?? [];
  // Every review, not just the ones loaded (the list stops at the latest 100)
  const total = data?.breakdown.reduce((n, b) => n + b.count, 0) ?? reviews.length;
  const mine = user ? reviews.find((r) => r.user?._id === user._id) : undefined;
  const average = product.ratings ?? 0;

  const remove = async (review: Review) => {
    if (!window.confirm("Delete this review?")) return;
    resToast(await deleteReview({ reviewId: review._id, productId: product._id }), null, "");
  };

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-16 scroll-mt-24 border-t border-zinc-200 pt-12 dark:border-zinc-800">
      <h2 id="reviews-heading" className="text-2xl font-bold tracking-tight">Customer reviews</h2>

      <div className="mt-8 grid gap-10 lg:grid-cols-[320px_1fr]">
        {/* Summary + your review */}
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-5xl font-bold tracking-tight">{total ? average.toFixed(1) : "–"}</span>
              <div>
                <Stars rating={average} className="text-lg" />
                <p className="mt-0.5 text-sm text-zinc-500">
                  {total ? `Based on ${total} review${total === 1 ? "" : "s"}` : "No reviews yet"}
                </p>
              </div>
            </div>
            <dl className="mt-5 space-y-2">
              {(data?.breakdown ?? [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0 }))).map(({ stars, count }) => (
                <div key={stars} className="flex items-center gap-3 text-sm">
                  <dt className="w-12 shrink-0 text-zinc-600 dark:text-zinc-400">{stars} star</dt>
                  <dd className="flex flex-1 items-center gap-3">
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <span className="block h-full rounded-full bg-amber-400" style={{ width: `${total ? (count / total) * 100 : 0}%` }} />
                    </span>
                    <span className="w-8 text-right text-zinc-500 tabular-nums">{count}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            {!user ? (
              <>
                <h3 className="font-semibold">Share your thoughts</h3>
                <p className="mt-1 text-sm text-zinc-500">Sign in to review this product.</p>
                <ButtonLink to="/login" state={{ from: location.pathname + "#reviews" }} variant="outline" className="mt-4 w-full">
                  Sign in to write a review
                </ButtonLink>
              </>
            ) : mine && !editing ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold">Your review</h3>
                  <div className="flex">
                    <Button variant="ghost" size="icon" className="size-8" aria-label="Edit your review" onClick={() => setEditing(true)}>
                      <LuPencil className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8 text-red-600" aria-label="Delete your review" loading={deleting} onClick={() => remove(mine)}>
                      {!deleting && <LuTrash2 className="size-4" />}
                    </Button>
                  </div>
                </div>
                <Stars rating={mine.rating} className="mt-2" />
                {mine.comment && <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{mine.comment}</p>}
              </>
            ) : (
              <>
                <h3 className="mb-4 font-semibold">{mine ? "Edit your review" : "Write a review"}</h3>
                <ReviewForm key={mine?._id ?? "new"} productId={product._id} existing={mine} onDone={() => setEditing(false)} />
              </>
            )}
          </div>
        </div>

        {/* List */}
        <div>
          {isLoading ? (
            <div className="space-y-6">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
          ) : total === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-zinc-300 px-6 py-14 text-center dark:border-zinc-700">
              <LuMessageSquare className="size-8 text-zinc-300 dark:text-zinc-600" />
              <p className="mt-3 font-medium">No reviews yet</p>
              <p className="mt-1 text-sm text-zinc-500">Bought this? Be the first to tell others what you think.</p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {reviews.map((review) => (
                <li key={review._id} className="flex gap-4 py-6 first:pt-0">
                  <Avatar user={review.user} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-medium">{review.user?.name ?? "Former customer"}</span>
                      {review.verified && (
                        <Badge tone="success"><LuBadgeCheck className="size-3.5" /> Verified purchase</Badge>
                      )}
                      <span className="text-xs text-zinc-400">{formatDate(review.createdAt)}</span>
                    </div>
                    <Stars rating={review.rating} className="mt-1.5 text-sm" />
                    {review.comment && (
                      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-zinc-700 dark:text-zinc-300">{review.comment}</p>
                    )}
                    {user?.role === "admin" && review.user?._id !== user._id && (
                      <button onClick={() => remove(review)} className="mt-2 text-xs font-medium text-red-600 hover:underline">
                        Remove review
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
