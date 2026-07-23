"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getAnalyses,
  getAnalysisById,
  retryAnalysis,
} from "@/features/analyses/api/analyses.api";
import type {
  AnalysesQuery,
  RetryAnalysisPayload,
} from "@/features/analyses/types/analysis.types";

export const analysisQueryKeys = {
  all: ["admin", "analyses"] as const,
  list: (query: AnalysesQuery) =>
    [...analysisQueryKeys.all, "list", query] as const,
  detail: (analysisId: string) =>
    [...analysisQueryKeys.all, "detail", analysisId] as const,
};

export function useAnalyses(query: AnalysesQuery) {
  return useQuery({
    queryKey: analysisQueryKeys.list(query),
    queryFn: ({ signal }) => getAnalyses(query, signal),
    placeholderData: keepPreviousData,
    refetchInterval: (queryResult) => {
      const hasActiveAnalysis = queryResult.state.data?.items.some((analysis) =>
        ["queued", "processing"].includes(analysis.status),
      );

      return hasActiveAnalysis ? 15_000 : false;
    },
    staleTime: 15_000,
  });
}

export function useAnalysis(analysisId: string) {
  return useQuery({
    queryKey: analysisQueryKeys.detail(analysisId),
    queryFn: ({ signal }) => getAnalysisById(analysisId, signal),
    enabled: Boolean(analysisId),
    refetchInterval: (queryResult) => {
      const status = queryResult.state.data?.status;
      return status === "queued" || status === "processing" ? 10_000 : false;
    },
    staleTime: 15_000,
  });
}

export function useRetryAnalysis(analysisId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RetryAnalysisPayload) =>
      retryAnalysis(analysisId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: analysisQueryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: analysisQueryKeys.detail(analysisId),
        }),
      ]);
    },
  });
}
