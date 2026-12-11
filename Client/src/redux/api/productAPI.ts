import {
  CategorySummaryResponse,
  RecentReviewsResponse,
  deleteProductRequest,
  ProductResponse,
  ReviewsResponse,
  updateProductRequest,
} from "./../../types/apiTypes";
import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "./baseQuery";
import {
  adminProductResponse,
  CategoriesResponse,
  MessageResponse,
  newProductRequest,
  AllproductResponse,
  SearchProductRequest,
  SearchProductResponse,
} from "../../types/apiTypes";

export const productAPI = createApi({
  reducerPath: "productAPI",
  baseQuery: authBaseQuery("product/"),
  tagTypes: ["product", "reviews"],
  endpoints: (builder) => ({
    latestProducts: builder.query<AllproductResponse, string>({
      query: () => "latest",
      providesTags: ["product"],
    }),

    allProducts: builder.query<adminProductResponse, string>({
      query: () => "admin-products",
      providesTags: ["product"],
    }),

    categories: builder.query<CategoriesResponse, string>({
      query: () => "categories",
      providesTags: ["product"],
    }),

    categorySummary: builder.query<CategorySummaryResponse, void>({
      query: () => "categories/summary",
      providesTags: ["product"],
    }),

    recentReviews: builder.query<RecentReviewsResponse, void>({
      query: () => "reviews/recent",
      providesTags: ["product", "reviews"],
    }),

    searchProducts: builder.query<SearchProductResponse, SearchProductRequest>({
      query: ({ price, search, sort, category, page }) => {
        let base = `all-products?search=${encodeURIComponent(search)}&page=${page}`;
        if (price) base += `&price=${price}`;
        if (sort) base += `&sort=${sort}`;
        if (category) base += `&category=${encodeURIComponent(category)}`;
        return base;
      },
      providesTags: ["product"],
    }),
    
    productDetails: builder.query<ProductResponse, string>({
      query: (id) => id,
      providesTags: ["product"],
    }),

    productReviews: builder.query<ReviewsResponse, string>({
      query: (id) => `${id}/reviews`,
      providesTags: (_r, _e, id) => [{ type: "reviews", id }],
    }),

    // Create or update your own review; the product's average changes too
    upsertReview: builder.mutation<MessageResponse, { productId: string; rating: number; comment: string }>({
      query: ({ productId, ...body }) => ({ url: `${productId}/review`, method: "POST", body }),
      invalidatesTags: (_r, _e, { productId }) => [{ type: "reviews", id: productId }, "product"],
    }),

    deleteReview: builder.mutation<MessageResponse, { reviewId: string; productId: string }>({
      query: ({ reviewId }) => ({ url: `review/${reviewId}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { productId }) => [{ type: "reviews", id: productId }, "product"],
    }),

    newProduct: builder.mutation<MessageResponse, newProductRequest>({
      query: ({ formData }) => ({
        url: "new",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["product"],
    }),

    updateProduct: builder.mutation<MessageResponse, updateProductRequest>({
      query: ({ productId, formData }) => ({
        url: productId,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["product"],
    }),

    deleteProduct: builder.mutation<MessageResponse, deleteProductRequest>({
      query: ({ productId }) => ({
        url: productId,
        method: "DELETE",
      }),
      invalidatesTags: ["product"],
    }),
  }),
});

export const {
  useLatestProductsQuery,
  useAllProductsQuery,
  useCategoriesQuery,
  useCategorySummaryQuery,
  useRecentReviewsQuery,
  useSearchProductsQuery,
  useNewProductMutation,
  useProductDetailsQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useProductReviewsQuery,
  useUpsertReviewMutation,
  useDeleteReviewMutation,
} = productAPI;
