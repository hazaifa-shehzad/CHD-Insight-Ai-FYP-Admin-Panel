"use client";

import { useTheme } from "next-themes";
import {
  FiBell,
  FiCheck,
  FiChevronDown,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSettings,
  FiSun,
  FiUser,
} from "react-icons/fi";

import { Button, cn } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useHasMounted } from "@/hooks/use-has-mounted";

export interface AdminUserSummary {
  name: string;
  email: string;
  initials?: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  description?: string;
  createdAtLabel: string;
  read: boolean;
  type?: "info" | "success" | "warning" | "error";
}

export interface AdminTopbarProps {
  user: AdminUserSummary;
  notifications?: AdminNotification[];
  onOpenMobileSidebar: () => void;
  onNotificationClick?: (notification: AdminNotification) => void;
  onMarkAllNotificationsRead?: () => void;
  onOpenProfile?: () => void;
  onOpenSettings?: () => void;
  onLogout?: () => void;
  className?: string;
}

const notificationDotClasses: Record<
  NonNullable<AdminNotification["type"]>,
  string
> = {
  info: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-destructive",
};

function getInitials(user: AdminUserSummary) {
  if (user.initials) return user.initials.slice(0, 2).toUpperCase();

  return user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function AdminTopbar({
  user,
  notifications = [],
  onOpenMobileSidebar,
  onNotificationClick,
  onMarkAllNotificationsRead,
  onOpenProfile,
  onOpenSettings,
  onLogout,
  className,
}: AdminTopbarProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useHasMounted();

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-20 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation"
          onClick={onOpenMobileSidebar}
        >
          <FiMenu className="size-5" aria-hidden="true" />
        </Button>

        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-foreground">Admin Console</p>
          <p className="text-xs text-muted-foreground">
            Premium Clinical Intelligence
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {mounted ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={
                  resolvedTheme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme"
                }
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
              >
                {resolvedTheme === "dark" ? (
                  <FiSun className="size-4" aria-hidden="true" />
                ) : (
                  <FiMoon className="size-4" aria-hidden="true" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {resolvedTheme === "dark" ? "Light theme" : "Dark theme"}
            </TooltipContent>
          </Tooltip>
        ) : (
          <Skeleton className="size-10 rounded-lg" />
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            >
              <FiBell className="size-4" aria-hidden="true" />
              {unreadCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-4 text-destructive-foreground">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[min(92vw,24rem)] p-0">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-semibold">Notifications</p>
                <p className="text-xs text-muted-foreground">
                  {unreadCount ? `${unreadCount} unread` : "You are up to date"}
                </p>
              </div>
              {unreadCount > 0 && onMarkAllNotificationsRead ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAllNotificationsRead}
                >
                  <FiCheck aria-hidden="true" />
                  Mark all read
                </Button>
              ) : null}
            </div>
            <DropdownMenuSeparator className="m-0" />

            <div className="max-h-96 overflow-y-auto p-1">
              {notifications.length ? (
                notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className="items-start gap-3 p-3"
                    disabled={!onNotificationClick}
                    onSelect={() => onNotificationClick?.(notification)}
                  >
                    <span
                      className={cn(
                        "mt-1 size-2 shrink-0 rounded-full",
                        notification.read
                          ? "bg-muted"
                          : notificationDotClasses[notification.type ?? "info"],
                      )}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-foreground">
                        {notification.title}
                      </span>
                      {notification.description ? (
                        <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                          {notification.description}
                        </span>
                      ) : null}
                      <span className="mt-1.5 block text-[11px] text-muted-foreground">
                        {notification.createdAtLabel}
                      </span>
                    </span>
                  </DropdownMenuItem>
                ))
              ) : (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-foreground">
                    No notifications
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    New administrative updates will appear here.
                  </p>
                </div>
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="h-11 gap-2 px-2 sm:px-3"
              aria-label="Open account menu"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {getInitials(user)}
              </span>
              <span className="hidden min-w-0 text-left md:block">
                <span className="block max-w-32 truncate text-xs font-semibold text-foreground">
                  {user.name}
                </span>
                <span className="block max-w-32 truncate text-[11px] text-muted-foreground">
                  {user.email}
                </span>
              </span>
              <FiChevronDown
                className="hidden size-4 text-muted-foreground sm:block"
                aria-hidden="true"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <span className="block truncate text-foreground">{user.name}</span>
              <span className="mt-0.5 block truncate font-normal">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {onOpenProfile ? (
              <DropdownMenuItem onSelect={onOpenProfile}>
                <FiUser aria-hidden="true" />
                Profile
              </DropdownMenuItem>
            ) : null}
            {onOpenSettings ? (
              <DropdownMenuItem onSelect={onOpenSettings}>
                <FiSettings aria-hidden="true" />
                Settings
              </DropdownMenuItem>
            ) : null}
            {onLogout ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={onLogout}
                >
                  <FiLogOut aria-hidden="true" />
                  Sign out
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
