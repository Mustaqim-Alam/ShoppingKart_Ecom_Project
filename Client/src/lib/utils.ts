import { twMerge } from "tailwind-merge";

const server = import.meta.env.VITE_SERVER as string;

/** Join class names, skipping falsy values; later Tailwind classes override conflicting earlier ones. */
export const cn = (...classes: (string | false | null | undefined)[]) =>
  twMerge(classes.filter(Boolean).join(" "));

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 129999 -> "₹1,29,999" */
export const formatPrice = (amount: number) => inr.format(amount || 0);

/** Product photos are served by the API from `uploads/`; absolute URLs pass through. */
export const imageUrl = (photo: string) =>
  /^https?:\/\//.test(photo) ? photo : `${server}/${photo.replace(/\\/g, "/")}`;

/** Spend this much (before tax) and shipping is free; must match calculatePrice. */
export const FREE_SHIPPING_THRESHOLD = 1000;

export const ORDER_STEPS = ["Processing", "Shipped", "Delivered"] as const;

/** "2026-12-03T…" -> "3 Dec 2026" */
export const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";
