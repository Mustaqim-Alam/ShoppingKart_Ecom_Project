import { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Tone = "neutral" | "brand" | "success" | "warning" | "danger";

const tones: Record<Tone, string> = {
  neutral: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  brand: "bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200",
  success:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  warning: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  danger: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export const Badge = ({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
      tones[tone],
      className
    )}
  >
    {children}
  </span>
);

export const Skeleton = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800",
      className
    )}
  />
);

export const Spinner = ({ className }: { className?: string }) => (
  <span
    role="status"
    aria-label="Loading"
    className={cn(
      "inline-block size-8 animate-spin rounded-full border-[3px] border-brand-600 border-r-transparent",
      className
    )}
  />
);

export const EmptyState = ({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
    <div className="mb-4 grid size-14 place-items-center rounded-full bg-brand-50 text-2xl text-brand-700 dark:bg-brand-950 dark:text-brand-300">
      {icon}
    </div>
    <h2 className="text-lg font-semibold">{title}</h2>
    {description && (
      <p className="mt-1 max-w-sm text-sm text-zinc-500">{description}</p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
