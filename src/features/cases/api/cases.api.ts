import { apiClient } from "@/lib/api/client";

import type {
  AdminCaseDetails,
  CaseTimelineEvent,
  CasesQuery,
  PaginatedCases,
} from "@/features/cases/types/case.types";

const CASES_ENDPOINT = "/admin/cases";

const cleanParams = (query: CasesQuery): Record<string, string | number> => {
  const params: Record<string, string | number> = {
    page: query.page,
    pageSize: query.pageSize,
    sortBy: query.sortBy ?? "submittedAt",
    sortOrder: query.sortOrder ?? "desc",
  };

  if (query.search) params.search = query.search;
  if (query.status && query.status !== "all") params.status = query.status;
  if (query.priority && query.priority !== "all") params.priority = query.priority;
  if (query.dataSource && query.dataSource !== "all") {
    params.dataSource = query.dataSource;
  }

  return params;
};

export async function getCases(
  query: CasesQuery,
  signal?: AbortSignal,
): Promise<PaginatedCases> {
  const response = await apiClient.get<PaginatedCases>(CASES_ENDPOINT, {
    params: cleanParams(query),
    signal,
  });

  return response.data;
}

export async function getCaseById(
  caseId: string,
  signal?: AbortSignal,
): Promise<AdminCaseDetails> {
  const response = await apiClient.get<AdminCaseDetails>(
    `${CASES_ENDPOINT}/${encodeURIComponent(caseId)}`,
    { signal },
  );

  return response.data;
}

export async function getCaseTimeline(
  caseId: string,
  signal?: AbortSignal,
): Promise<CaseTimelineEvent[]> {
  const response = await apiClient.get<CaseTimelineEvent[]>(
    `${CASES_ENDPOINT}/${encodeURIComponent(caseId)}/timeline`,
    { signal },
  );

  return response.data;
}
