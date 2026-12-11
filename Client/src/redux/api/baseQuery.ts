import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { auth } from "../../Firebase";

// The signed-in user's Firebase ID token (refreshed by Firebase when needed)
export const getAuthToken = async () => auth.currentUser?.getIdToken();

// fetchBaseQuery for /api/v1/<path> that sends `Authorization: Bearer <token>`
export const authBaseQuery = (path: string) =>
  fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/${path}`,
    prepareHeaders: async (headers) => {
      const token = await getAuthToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  });
