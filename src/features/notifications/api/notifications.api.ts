import type {
  AdminNotification,
  NotificationFilters,
  NotificationPage,
} from "@/features/notifications/types/notification.types";
import { apiClient } from "@/lib/api/api-client";
import type { ApiResponse } from "@/types/api.types";

const NOTIFICATIONS_ENDPOINT = "/admin/notifications";

export async function getNotifications(
  filters: NotificationFilters = {},
  signal?: AbortSignal,
): Promise<NotificationPage> {
  const response = await apiClient.get<ApiResponse<NotificationPage>>(
    NOTIFICATIONS_ENDPOINT,
    {
      signal,
      params: {
        cursor: filters.cursor,
        limit: filters.limit ?? 10,
        unreadOnly: filters.unreadOnly || undefined,
      },
    },
  );

  return response.data.data;
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<AdminNotification> {
  const response = await apiClient.patch<ApiResponse<AdminNotification>>(
    `${NOTIFICATIONS_ENDPOINT}/${encodeURIComponent(notificationId)}/read`,
  );

  return response.data.data;
}

export async function markAllNotificationsAsRead(): Promise<{ readAt: string }> {
  const response = await apiClient.patch<ApiResponse<{ readAt: string }>>(
    `${NOTIFICATIONS_ENDPOINT}/read-all`,
  );

  return response.data.data;
}
