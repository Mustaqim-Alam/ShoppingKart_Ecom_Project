// Chart colours. The categorical order was validated with the dataviz palette checker
// (lightness band, chroma, colour-blind separation, contrast) for each surface:
// light on #ffffff, dark on zinc-900 #18181b. Keep the order; never cycle past it.
export const SERIES = {
  light: ["#0d9488", "#f47230", "#6a4ce2", "#f2a600", "#ee7fac"],
  dark: ["#0fa697", "#e76624", "#9887ef", "#d28e05", "#e24d8b"],
};

export const CHART_INK = {
  light: { text: "#71717a", grid: "#f4f4f5", tooltipBg: "#18181b", tooltipText: "#fafafa" },
  dark: { text: "#a1a1aa", grid: "#27272a", tooltipBg: "#fafafa", tooltipText: "#18181b" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Labels for the last `n` months, oldest first, ending with the current month. */
export const lastMonths = (n: number, now = new Date()) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return d.getMonth() === 0 || i === 0 ? `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}` : MONTHS[d.getMonth()];
  });

/** 123456 -> "₹1.2L", 4500 -> "₹4.5K" (axis ticks) */
export const compactINR = (n: number) =>
  "₹" + new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);
