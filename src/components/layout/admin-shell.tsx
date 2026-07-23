"use client";

import * as React from "react";
import { motion } from "motion/react";

import { AdminSidebar } from "@/components/layout/admin-sidebar";
import {
  AdminTopbar,
  type AdminNotification,
  type AdminUserSummary,
} from "@/components/layout/admin-topbar";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import type { AdminNavigationItem } from "@/components/layout/sidebar-navigation";
import { TooltipProvider } from "@/components/ui/tooltip";

export interface AdminShellProps {
  children: React.ReactNode;
  user: AdminUserSummary;
  navigation?: AdminNavigationItem[];
  notifications?: AdminNotification[];
  logoSrc?: string;
  onNotificationClick?: (notification: AdminNotification) => void;
  onMarkAllNotificationsRead?: () => void;
  onOpenProfile?: () => void;
  onOpenSettings?: () => void;
  onLogout?: () => void;
}

export function AdminShell({
  children,
  user,
  navigation,
  notifications,
  logoSrc,
  onNotificationClick,
  onMarkAllNotificationsRead,
  onOpenProfile,
  onOpenSettings,
  onLogout,
}: AdminShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);

  return (
    <TooltipProvider delayDuration={250}>
      <div className="min-h-dvh bg-background text-foreground">
        <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
          <AdminSidebar
            navigation={navigation}
            logoSrc={logoSrc}
            onLogout={onLogout}
          />
        </div>

        <MobileSidebar
          open={mobileSidebarOpen}
          onOpenChange={setMobileSidebarOpen}
          navigation={navigation}
          logoSrc={logoSrc}
          onLogout={onLogout}
        />

        <div className="min-h-dvh lg:pl-72">
          <AdminTopbar
            user={user}
            notifications={notifications}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            onNotificationClick={onNotificationClick}
            onMarkAllNotificationsRead={onMarkAllNotificationsRead}
            onOpenProfile={onOpenProfile}
            onOpenSettings={onOpenSettings}
            onLogout={onLogout}
          />

          <motion.main
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8"
          >
            {children}
          </motion.main>
        </div>
      </div>
    </TooltipProvider>
  );
}
