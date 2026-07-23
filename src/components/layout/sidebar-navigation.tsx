"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  FiActivity,
  FiCpu,
  FiGrid,
  FiMessageSquare,
  FiSettings,
  FiUsers,
} from "react-icons/fi";
import { HiOutlineDocumentMagnifyingGlass } from "react-icons/hi2";
import type { IconType } from "react-icons";

import { cn } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface AdminNavigationItem {
  label: string;
  href: string;
  icon: IconType;
  exact?: boolean;
  badge?: string | number;
}

export const defaultAdminNavigation: AdminNavigationItem[] = [
  { label: "Dashboard", href: "/admin", icon: FiGrid, exact: true },
  { label: "Users & Roles", href: "/admin/users", icon: FiUsers },
  {
    label: "Case Monitoring",
    href: "/admin/cases",
    icon: HiOutlineDocumentMagnifyingGlass,
  },
  {
    label: "Analysis Monitoring",
    href: "/admin/analyses",
    icon: FiActivity,
  },
  { label: "AI Model", href: "/admin/ai-model", icon: FiCpu },
  {
    label: "Doctor Feedback",
    href: "/admin/feedback",
    icon: FiMessageSquare,
  },
  { label: "Settings", href: "/admin/settings", icon: FiSettings },
];

export interface SidebarNavigationProps {
  items?: AdminNavigationItem[];
  collapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
}

export function SidebarNavigation({
  items = defaultAdminNavigation,
  collapsed = false,
  onNavigate,
  className,
}: SidebarNavigationProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin navigation"
      className={cn("flex flex-col gap-1", className)}
    >
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        const link = (
          <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
              active
                ? "text-primary"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              collapsed && "justify-center px-2",
            )}
          >
            {active ? (
              <motion.span
                layoutId="admin-sidebar-active"
                className="absolute inset-0 rounded-xl bg-primary/10"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                aria-hidden="true"
              />
            ) : null}
            <Icon className="relative z-10 size-5 shrink-0" aria-hidden="true" />
            {!collapsed ? (
              <>
                <span className="relative z-10 truncate">{item.label}</span>
                {item.badge !== undefined ? (
                  <span className="relative z-10 ml-auto rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {item.badge}
                  </span>
                ) : null}
              </>
            ) : null}
          </Link>
        );

        return collapsed ? (
          <Tooltip key={item.href}>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ) : (
          <React.Fragment key={item.href}>{link}</React.Fragment>
        );
      })}
    </nav>
  );
}
