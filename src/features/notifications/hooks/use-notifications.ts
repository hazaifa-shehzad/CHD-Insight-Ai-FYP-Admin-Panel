"use client";

import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/features/notifications/api/notifications.api";
import type {
  AdminNotification,
  NotificationFilters,
  NotificationPage,
} from "@/features/notifications/types/notification.types";
import type { ApiError } from "@/lib/api/api-error";

export const notificationKeys = {
  all: ["admin-notifications"] as const,
  list: (filters: Omit<NotificationFilters, "cursor">) =>
    [...notificationKeys.all, "list", filters] as const,
};

export function useNotifications(
  filters: Omit<NotificationFilters, "cursor"> = {},
) {
  const queryClient = useQueryClient();
  const queryKey = notificationKeys.list(filters);

  const notificationsQuery = useInfiniteQuery<
    NotificationPage,
    ApiError,
    InfiniteData<NotificationPage>,
    typeof queryKey,
    string | undefined
  >({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      getNotifications(
        {
          ...filters,
          cursor: pageParam,
        },
        signal,
      ),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const markReadMutation = useMutation<AdminNotification, ApiError, string>({
    mutationFn: (notificationId: string) => markNotificationAsRead(notificationId),
    onSuccess: (updatedNotification) => {
      queryClient.setQueriesData<InfiniteData<NotificationPage>>(
        { queryKey: notificationKeys.all },
        (currentData) => {
          if (!currentData) {
            return currentData;
          }

          const wasUnread = currentData.pages.some((page) =>
            page.items.some(
              (item) => item.id === updatedNotification.id && item.readAt === null,
            ),
          );

          return {
            ...currentData,
            pages: currentData.pages.map((page) => ({
              ...page,
              unreadCount: wasUnread
                ? Math.max(0, page.unreadCount - 1)
                : page.unreadCount,
              items: page.items.map((item) =>
                item.id === updatedNotification.id ? updatedNotification : item,
              ),
            })),
          };
        },
      );
    },
    onError: (error: ApiError) => {
      toast.error("Notification could not be updated", {
        description: error.message,
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });

  const markAllReadMutation = useMutation<{ readAt: string }, ApiError, void>({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: ({ readAt }) => {
      queryClient.setQueriesData<InfiniteData<NotificationPage>>(
        { queryKey: notificationKeys.all },
        (currentData) => {
          if (!currentData) {
            return currentData;
          }

          return {
            ...currentData,
            pages: currentData.pages.map((page) => ({
              ...page,
              unreadCount: 0,
              items: page.items.map((item) => ({
                ...item,
                readAt: item.readAt ?? readAt,
              })),
            })),
          };
        },
      );

      toast.success("Notifications marked as read");
    },
    onError: (error: ApiError) => {
      toast.error("Notifications could not be updated", {
        description: error.message,
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });

  const notifications =
    notificationsQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const firstPage = notificationsQuery.data?.pages[0];

  return {
    notifications,
    total: firstPage?.total ?? 0,
    unreadCount: firstPage?.unreadCount ?? 0,
    notificationsQuery,
    markReadMutation,
    markAllReadMutation,
  };
}
