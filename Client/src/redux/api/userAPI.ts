import { createApi } from "@reduxjs/toolkit/query/react";
import axios from "axios";
import { MessageResponse, signUpRequest, userResponse } from "../../types/apiTypes";
import { User } from "../../types/types";
import { authBaseQuery, getAuthToken } from "./baseQuery";

export type ProfileUpdate = Partial<Pick<User, "name" | "gender" | "dob">>;

export const userAPI = createApi({
  reducerPath: "userAPI",
  baseQuery: authBaseQuery("user/"),
  tagTypes: ["users"],
  endpoints: (builder) => ({
    // Creates the account for the signed-in Firebase user (Google or email)
    login: builder.mutation<MessageResponse, signUpRequest>({
      query: (user) => ({
        url: "new",
        method: "POST",
        body: user,
      }),
      invalidatesTags: ["users"],
    }),
    updateMe: builder.mutation<MessageResponse & { user: User }, ProfileUpdate>({
      query: (body) => ({ url: "me", method: "PUT", body }),
      invalidatesTags: ["users"],
    }),
    // Admin only
    allUsers: builder.query<{ users: User[] }, void>({
      query: () => "all",
      providesTags: ["users"],
    }),
    deleteUser: builder.mutation<MessageResponse, string>({
      query: (id) => ({ url: id, method: "DELETE" }),
      invalidatesTags: ["users"],
    }),
  }),
});

/**
 * The signed-in user's account, or null when they are signed in with Firebase
 * but haven't completed their profile yet (the server answers 404).
 */
export const getMe = async (): Promise<User | null> => {
  try {
    const { data } = await axios.get<userResponse>(
      `${import.meta.env.VITE_SERVER}/api/v1/user/me`,
      { headers: { Authorization: `Bearer ${await getAuthToken()}` } }
    );
    return data.user;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return null;
    throw err;
  }
};

export const {
  useLoginMutation,
  useUpdateMeMutation,
  useAllUsersQuery,
  useDeleteUserMutation,
} = userAPI;
