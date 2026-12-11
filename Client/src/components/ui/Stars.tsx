import { KeyboardEvent, useState } from "react";
import { LuStar } from "react-icons/lu";
import { cn } from "../../lib/utils";

/** Read-only stars; fractional ratings fill partially (4.3 -> 4 and a third). */
export const Stars = ({ rating, className }: { rating: number; className?: string }) => (
  <span
    className={cn("relative inline-flex shrink-0", className)}
    role="img"
    aria-label={`Rated ${rating.toFixed(1)} out of 5`}
  >
    <span className="flex text-zinc-300 dark:text-zinc-700">
      {[0, 1, 2, 3, 4].map((i) => (
        <LuStar key={i} className="size-[1em] fill-current" />
      ))}
    </span>
    <span
      className="absolute inset-y-0 left-0 flex overflow-hidden text-amber-400"
      style={{ width: `${(Math.max(0, Math.min(5, rating)) / 5) * 100}%` }}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <LuStar key={i} className="size-[1em] shrink-0 fill-current" />
      ))}
    </span>
  </span>
);

const labels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** 1-5 star picker: a radio group, so arrow keys work. */
export const StarInput = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") onChange(Math.min(5, value + 1));
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") onChange(Math.max(1, value - 1));
    else return;
    e.preventDefault();
  };

  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Your rating" className="flex" onMouseLeave={() => setHover(0)} onKeyDown={onKeyDown}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}, ${labels[n]}`}
            tabIndex={value === n || (value === 0 && n === 1) ? 0 : -1}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            className="rounded p-0.5 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:outline-none"
          >
            <LuStar
              className={cn(
                "size-7 transition-colors",
                n <= shown ? "fill-amber-400 text-amber-400" : "fill-transparent text-zinc-300 dark:text-zinc-600"
              )}
            />
          </button>
        ))}
      </div>
      <span className="text-sm text-zinc-500" aria-hidden>{labels[shown]}</span>
    </div>
  );
};
