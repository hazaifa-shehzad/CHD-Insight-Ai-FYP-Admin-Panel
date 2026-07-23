"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
  getCaseById,
  getCases,
  getCaseTimeline,
} from "@/features/cases/api/cases.api";
import type { CasesQuery } from "@/features/cases/types/case.types";

export const caseQueryKeys = {
  all: ["admin", "cases"] as const,
  list: (query: CasesQuery) => [...caseQueryKeys.all, "list", query] as const,
  detail: (caseId: string) => [...caseQueryKeys.all, "detail", caseId] as const,
  timeline: (caseId: string) =>
    [...caseQueryKeys.all, "timeline", caseId] as const,
};

export function useCases(query: CasesQuery) {
  return useQuery({
    queryKey: caseQueryKeys.list(query),
    queryFn: ({ signal }) => getCases(query, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useCase(caseId: string) {
  return useQuery({
    queryKey: caseQueryKeys.detail(caseId),
    queryFn: ({ signal }) => getCaseById(caseId, signal),
    enabled: Boolean(caseId),
    staleTime: 30_000,
  });
}

export function useCaseTimeline(caseId: string) {
  return useQuery({
    queryKey: caseQueryKeys.timeline(caseId),
    queryFn: ({ signal }) => getCaseTimeline(caseId, signal),
    enabled: Boolean(caseId),
    staleTime: 30_000,
  });
}
