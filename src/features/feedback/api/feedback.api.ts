import { apiClient } from "@/lib/api/client";

import type {
  DoctorFeedbackDetails,
  FeedbackQuery,
  PaginatedFeedback,
} from "@/features/feedback/types/feedback.types";

const FEEDBACK_ENDPOINT = "/admin/feedback";

const cleanParams = (query: FeedbackQuery): Record<string, string | number> => {
  const params: Record<string, string | number> = {
    page: query.page,
    pageSize: query.pageSize,
    sortBy: query.sortBy ?? "submittedAt",
    sortOrder: query.sortOrder ?? "desc",
  };

  if (query.search) params.search = query.search;
  if (query.status && query.status !== "all") params.status = query.status;
  if (query.category && query.category !== "all") {
    params.category = query.category;
  }
  if (query.rating && query.rating !== "all") params.rating = query.rating;

  return params;
};

export async function getFeedback(
  query: FeedbackQuery,
  signal?: AbortSignal,
): Promise<PaginatedFeedback> {
  const response = await apiClient.get<PaginatedFeedback>(FEEDBACK_ENDPOINT, {
    params: cleanParams(query),
    signal,
  });

  return response.data;
}

export async function getFeedbackById(
  feedbackId: string,
  signal?: AbortSignal,
): Promise<DoctorFeedbackDetails> {
  const response = await apiClient.get<DoctorFeedbackDetails>(
    `${FEEDBACK_ENDPOINT}/${encodeURIComponent(feedbackId)}`,
    { signal },
  );

  return response.data;
}
