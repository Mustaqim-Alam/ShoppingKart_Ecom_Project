import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "./baseQuery";

/** One entry per category: `{ [category]: percent of products }`. */
export type CategoryShare = Record<string, number>;

export type Stats = {
  changePercent: { revenue: number; user: number; order: number; product: number };
  count: { user: number; product: number; order: number; revenue: number };
  /** Last 6 months, oldest first, ending with the current month. */
  chart: { order: number[]; revenue: number[] };
  categoriesCount: CategoryShare[];
  userGenderRatio: { male: number; female: number };
  latestTransaction: {
    _id: string;
    status: string;
    total: number;
    discount: number;
    quantity: number;
  }[];
};

export type PieCharts = {
  orderFullFilmentsStatus: { processing: number; shipped: number; delivered: number; cancelled?: number };
  categoriesCount: CategoryShare[];
  stockAvailablity: { inStock: number; productOutOfStock: number };
  revenueDistibution: {
    netMargin: number;
    discount: number;
    productCost: number;
    brunt: number;
    marketingCost: number;
  };
  userAgeGroup: { teen: number; adult: number; old: number };
  adminUSer: { admin: number; user: number };
};

/** Monthly counts, oldest first, ending with the current month. */
export type BarCharts = { users: number[]; products: number[]; orderCounts: number[] };
export type LineCharts = { users: number[]; products: number[]; discount: number[]; revenue: number[] };

export const dashboardAPI = createApi({
  reducerPath: "dashboardAPI",
  baseQuery: authBaseQuery("dashboard/"),
  // Stats change whenever products, orders or users do; always refetch when a page opens.
  refetchOnMountOrArgChange: true,
  endpoints: (builder) => ({
    stats: builder.query<{ stats: Stats }, void>({ query: () => "stats" }),
    pie: builder.query<{ chart: PieCharts }, void>({ query: () => "pie" }),
    bar: builder.query<{ charts: BarCharts }, void>({ query: () => "bar" }),
    line: builder.query<{ charts: LineCharts }, void>({ query: () => "line" }),
  }),
});

export const { useStatsQuery, usePieQuery, useBarQuery, useLineQuery } = dashboardAPI;
