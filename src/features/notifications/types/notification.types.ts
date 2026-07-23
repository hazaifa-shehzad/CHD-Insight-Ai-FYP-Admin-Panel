export type NotificationType =
  | "CASE"
  | "ANALYSIS"
  | "FEEDBACK"
  | "SECURITY"
  | "SYSTEM";

export interface AdminNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string | null;
  createdAt: string;
  readAt: string | null;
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
