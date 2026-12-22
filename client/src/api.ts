import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { callFiltersToSearchParams } from "@shared/callQuery";
import type { Call, CallFilters, CallListResponse } from "@shared/types";

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Call"],
  endpoints: (build) => ({
    getCalls: build.query<CallListResponse, CallFilters>({
      query: (filters) => ({
        url: "/calls",
        params: callFiltersToSearchParams(filters),
      }),
      providesTags: [{ type: "Call", id: "LIST" }],
    }),
    getCall: build.query<Call, string>({
      query: (id) => `/calls/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Call", id }],
    }),
    invalidateCalls: build.mutation<void, void>({
      queryFn: () => ({ data: undefined }),
      invalidatesTags: [{ type: "Call", id: "LIST" }],
    }),
  }),
});

export const { useGetCallsQuery, useGetCallQuery, useInvalidateCallsMutation } = api;
