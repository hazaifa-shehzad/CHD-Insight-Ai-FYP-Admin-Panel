import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/api-error";

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 2) {
    return false;
  }

  if (error instanceof ApiError && error.statusCode) {
    return error.statusCode >= 500 || error.statusCode === 408 || error.statusCode === 429;
  }

  return true;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 10 * 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
