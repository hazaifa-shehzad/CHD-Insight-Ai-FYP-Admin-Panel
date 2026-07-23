"use client";

import { useQuery } from "@tanstack/react-query";

import { getAiModelInformation } from "@/features/ai-model/api/ai-model.api";

export const aiModelQueryKey = ["admin", "ai-model", "information"] as const;

export function useAiModel() {
  return useQuery({
    queryKey: aiModelQueryKey,
    queryFn: ({ signal }) => getAiModelInformation(signal),
    staleTime: 5 * 60_000,
  });
}
