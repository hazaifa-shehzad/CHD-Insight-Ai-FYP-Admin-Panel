"use client";

import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import {
  FiActivity,
  FiAlertCircle,
  FiBell,
  FiCheck,
  FiChevronRight,
  FiMessageSquare,
  FiRefreshCw,
  FiShield,
} from "react-icons/fi";
import { MdOutlineMonitorHeart } from "react-icons/md";

import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import type {
  AdminNotification,
  NotificationType,
} from "@/features/notifications/types/notification.types";
import { cn } from "@/lib/utils/cn";
import { formatRelativeTime } from "@/lib/utils/format-date";

const notificationIcons: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  USER_APPROVAL_REQUIRED: FiShield,
  ANALYSIS_FAILED: FiAlertCircle,
  ANALYSIS_QUEUE_DELAY: FiActivity,
  NEW_DOCTOR_FEEDBACK: FiMessageSquare,
  IMPORTANT_CASE_STATUS_CHANGE: MdOutlineMonitorHeart,
  MODEL_METADATA_UNAVAILABLE: FiBell,
};

type NotificationFilter = "all" | "unread";

export function NotificationMenu(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const {
    notifications,
    unreadCount,
    notificationsQuery,
    markReadMutation,
    markAllReadMutation,
  } = useNotifications({
    unreadOnly: filter === "unread",
    limit: 8,
  });

  const markRead = (notification: AdminNotification): void => {
    if (!notification.readAt && !markReadMutation.isPending) {
      markReadMutation.mutate(notification.id);
    }
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="relative inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
        >
          <FiBell className="size-[18px]" />
          {unreadCount > 0 ? (
            <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full border-2 border-background bg-destructive px-1 text-[10px] font-bold leading-4 text-destructive-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          ) : null}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={10}
          collisionPadding={12}
          className="z-50 w-[calc(100vw-1.5rem)] max-w-[420px] overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-clinical outline-none"
          asChild
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border p-4 sm:p-5">
              <div>
                <h2 className="font-semibold text-popover-foreground">Notifications</h2>
                <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
                  {unreadCount === 0
                    ? "You are all caught up."
                    : `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => markAllReadMutation.mutate()}
                disabled={unreadCount === 0 || markAllReadMutation.isPending}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {markAllReadMutation.isPending ? (
                  <FiRefreshCw className="size-3.5 animate-spin" />
                ) : (
                  <FiCheck className="size-3.5" />
                )}
                Mark all read
              </button>
            </div>

            <div className="border-b border-border px-4 pt-3">
              <div
                className="grid grid-cols-2 rounded-xl bg-muted p-1"
                role="tablist"
                aria-label="Notification filters"
              >
                {(["all", "unread"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={filter === item}
                    onClick={() => setFilter(item)}
                    className={cn(
                      "h-8 rounded-lg text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      filter === item
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[min(65vh,520px)] overflow-y-auto">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={filter}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  {notificationsQuery.isPending ? (
                    <NotificationListSkeleton />
                  ) : notificationsQuery.isError ? (
                    <NotificationError
                      message={notificationsQuery.error.message}
                      retrying={notificationsQuery.isFetching}
                      onRetry={() => void notificationsQuery.refetch()}
                    />
                  ) : notifications.length === 0 ? (
                    <NotificationEmpty filter={filter} />
                  ) : (
                    <div className="divide-y divide-border">
                      {notifications.map((notification) => (
                        <NotificationItem
                          key={notification.id}
                          notification={notification}
                          onOpen={() => markRead(notification)}
                          onClose={() => setOpen(false)}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {notificationsQuery.hasNextPage ? (
              <div className="border-t border-border p-3">
                <button
                  type="button"
                  onClick={() => void notificationsQuery.fetchNextPage()}
                  disabled={notificationsQuery.isFetchingNextPage}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {notificationsQuery.isFetchingNextPage ? (
                    <FiRefreshCw className="size-4 animate-spin" />
                  ) : null}
                  Load more
                </button>
              </div>
            ) : null}
            <Popover.Arrow className="fill-border" />
          </motion.div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface NotificationItemProps {
  notification: AdminNotification;
  onOpen: () => void;
  onClose: () => void;
}

function NotificationItem({
  notification,
  onOpen,
  onClose,
}: NotificationItemProps): React.JSX.Element {
  const Icon = notificationIcons[notification.type];
  const content = (
    <>
      <span
        className={cn(
          "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl",
          notification.readAt
            ? "bg-muted text-muted-foreground"
            : "bg-primary/10 text-primary",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start gap-2">
          <span className="line-clamp-1 flex-1 text-sm font-semibold text-foreground">
            {notification.title}
          </span>
          {!notification.readAt ? (
            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />
          ) : null}
        </span>
        <span className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
          {notification.message}
        </span>
        <span className="mt-2 block text-[11px] font-medium text-muted-foreground">
          {formatRelativeTime(notification.createdAt)}
        </span>
      </span>
      {notification.href ? (
        <FiChevronRight className="mt-2 size-4 shrink-0 text-muted-foreground" />
      ) : null}
    </>
  );

  const className = cn(
    "flex w-full items-start gap-3 p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
    notification.readAt ? "bg-popover hover:bg-muted/60" : "bg-primary/[0.035] hover:bg-primary/[0.07]",
  );

  if (notification.href) {
    return (
      <Link
        href={notification.href}
        onClick={() => {
          onOpen();
          onClose();
        }}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onOpen} className={className}>
      {content}
    </button>
  );
}

function NotificationListSkeleton(): React.JSX.Element {
  return (
    <div className="divide-y divide-border" aria-label="Loading notifications" aria-busy="true">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="flex animate-pulse gap-3 p-4">
          <div className="size-9 rounded-xl bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-muted" />
            <div className="h-3 w-full rounded bg-muted" />
            <div className="h-3 w-20 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function NotificationError({
  message,
  retrying,
  onRetry,
}: {
  message: string;
  retrying: boolean;
  onRetry: () => void;
}): React.JSX.Element {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
        <FiAlertCircle className="size-5" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-foreground">
        Unable to load notifications
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-60"
      >
        <FiRefreshCw className={cn("size-3.5", retrying && "animate-spin")} />
        Retry
      </button>
    </div>
  );
}

function NotificationEmpty({ filter }: { filter: NotificationFilter }): React.JSX.Element {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
        <FiBell className="size-5" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-foreground">
        {filter === "unread" ? "No unread notifications" : "No notifications yet"}
      </h3>
      <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
        {filter === "unread"
          ? "New operational updates will appear here when they need your attention."
          : "Case, analysis, feedback, security, and system updates will appear here."}
      </p>
    </div>
  );
}
