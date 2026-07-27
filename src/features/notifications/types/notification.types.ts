export type NotificationType = "USER_APPROVAL_REQUIRED" | "ANALYSIS_FAILED" | "ANALYSIS_QUEUE_DELAY" | "NEW_DOCTOR_FEEDBACK" | "IMPORTANT_CASE_STATUS_CHANGE" | "MODEL_METADATA_UNAVAILABLE";

export interface AdminNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string | null;
  createdAt: string;
  readAt: string | null;
  notificationId?: string;
  relatedEntityType?: "USER" | "CASE" | "ANALYSIS" | "FEEDBACK" | "MODEL";
  relatedEntityId?: string;
  severity?: "INFO" | "WARNING" | "CRITICAL";
}

export interface NotificationPage {
  items: AdminNotification[];
  nextCursor?: string;
  total: number;
  unreadCount: number;
}

export interface NotificationFilters {
  unreadOnly?: boolean;
  cursor?: string;
  limit?: number;
}
