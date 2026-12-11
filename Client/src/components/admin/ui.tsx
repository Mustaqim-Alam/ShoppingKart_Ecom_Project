import { ReactNode } from "react";
import { IconType } from "react-icons";
import { LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import { useTheme } from "../../hooks";
import { SERIES } from "../../lib/chartTheme";
import { cn } from "../../lib/utils";

export const PageHeader = ({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </div>
);

export const Card = ({
  title,
  description,
  actions,
  className,
  children,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <section
    className={cn(
      "rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900",
      className
    )}
  >
    {(title || actions) && (
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          {title && <h2 className="font-semibold">{title}</h2>}
          {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
        </div>
        {actions}
      </div>
    )}
    {children}
  </section>
);

/** Headline number with month-over-month change. */
export const StatCard = ({
  label,
  value,
  change,
  icon: Icon,
}: {
  label: string;
  value: string;
  change?: number;
  icon: IconType;
}) => (
  <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-zinc-500">{label}</p>
      <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
        <Icon className="size-4.5" />
      </span>
    </div>
    <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
    {change !== undefined && (
      <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 font-medium",
            change >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
          )}
        >
          {change >= 0 ? <LuTrendingUp className="size-3.5" /> : <LuTrendingDown className="size-3.5" />}
          {change >= 0 ? "+" : ""}
          {change}%
        </span>
        vs last month
      </p>
    )}
  </div>
);

/** Chart card with a legend (for 2+ series) and the numbers as a table, for screen readers and exact values. */
export const ChartCard = ({
  title,
  description,
  legend,
  table,
  className,
  children,
}: {
  title: string;
  description?: string;
  legend?: string[];
  table: { headers: string[]; rows: (string | number)[][] };
  className?: string;
  children: ReactNode;
}) => (
  <Card title={title} description={description} className={className}>
    {legend && legend.length > 1 && <Legend labels={legend} className="mb-4" />}
    <div role="img" aria-label={`${title} chart. Exact values are in the data table below.`}>
      {children}
    </div>
    <details className="group mt-4 text-sm">
      <summary className="cursor-pointer text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
        Show data
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-zinc-500">
            <tr>
              {table.headers.map((h) => (
                <th key={h} scope="col" className="py-1.5 pr-4 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {table.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} className="py-1.5 pr-4 tabular-nums">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  </Card>
);

/** Swatch + name for each series, in palette order. */
export const Legend = ({ labels, className }: { labels: string[]; className?: string }) => {
  const { theme } = useTheme();
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400", className)}>
      {labels.map((label, i) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: SERIES[theme][i] }} />
          {label}
        </li>
      ))}
    </ul>
  );
};

/** Part-to-whole as one segmented bar with a labelled legend (values + percentages). */
export const SegmentedBar = ({
  segments,
  format = (n) => n.toLocaleString("en-IN"),
}: {
  segments: { label: string; value: number }[];
  format?: (n: number) => string;
}) => {
  const { theme } = useTheme();
  const total = segments.reduce((s, x) => s + Math.max(0, x.value), 0);
  if (total === 0) return <p className="text-sm text-zinc-500">No data yet.</p>;
  return (
    <div className="@container">
      <div className="flex h-8 gap-0.5 overflow-hidden rounded-md">
        {segments.map((s, i) =>
          s.value > 0 ? (
            <div
              key={s.label}
              title={`${s.label}: ${format(s.value)} (${Math.round((s.value / total) * 100)}%)`}
              className="h-full transition-opacity hover:opacity-80"
              style={{ width: `${(s.value / total) * 100}%`, backgroundColor: SERIES[theme][i] }}
            />
          ) : null
        )}
      </div>
      <ul className="mt-4 grid gap-2 @md:grid-cols-2">
        {segments.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2 text-sm">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: SERIES[theme][i] }} />
            <span className="text-zinc-600 dark:text-zinc-400">{s.label}</span>
            <span className="ml-auto font-medium tabular-nums">{format(s.value)}</span>
            <span className="w-10 text-right text-xs text-zinc-500 tabular-nums">
              {Math.round((Math.max(0, s.value) / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Ranked horizontal bars for one measure across categories (one colour). */
export const RankedBars = ({
  items,
  format = (n) => `${n}%`,
  max,
}: {
  items: { label: string; value: number }[];
  format?: (n: number) => string;
  max?: number;
}) => {
  const { theme } = useTheme();
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const top = max ?? Math.max(1, ...sorted.map((i) => i.value));
  if (sorted.length === 0) return <p className="text-sm text-zinc-500">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {sorted.map((item) => (
        <li key={item.label} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm">
          <span className="truncate text-zinc-600 capitalize dark:text-zinc-400">{item.label}</span>
          <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full"
              style={{ width: `${(item.value / top) * 100}%`, backgroundColor: SERIES[theme][0] }}
            />
          </div>
          <span className="text-right font-medium tabular-nums">{format(item.value)}</span>
        </li>
      ))}
    </ul>
  );
};

export const ErrorCard = ({ message }: { message?: string }) => (
  <Card>
    <p className="text-sm text-red-600">{message ?? "Couldn't load this data. Is the API running?"}</p>
  </Card>
);
