"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
  getFeedback,
  getFeedbackById,
} from "@/features/feedback/api/feedback.api";
import type { FeedbackQuery } from "@/features/feedback/types/feedback.types";

export const feedbackQueryKeys = {
  all: ["admin", "feedback"] as const,
  list: (query: FeedbackQuery) =>
    [...feedbackQueryKeys.all, "list", query] as const,
  detail: (feedbackId: string) =>
    [...feedbackQueryKeys.all, "detail", feedbackId] as const,
};

export function useFeedback(query: FeedbackQuery) {
  return useQuery({
    queryKey: feedbackQueryKeys.list(query),
    queryFn: ({ signal }) => getFeedback(query, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useFeedbackItem(feedbackId: string, enabled = true) {
  return useQuery({
    queryKey: feedbackQueryKeys.detail(feedbackId),
    queryFn: ({ signal }) => getFeedbackById(feedbackId, signal),
    enabled: enabled && Boolean(feedbackId),
    staleTime: 60_000,
  });
}
