"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { FiLogOut } from "react-icons/fi";

import {
  SidebarNavigation,
  type AdminNavigationItem,
} from "@/components/layout/sidebar-navigation";
import { Button, cn } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface AdminSidebarProps {
  navigation?: AdminNavigationItem[];
  collapsed?: boolean;
  logoSrc?: string;
  onLogout?: () => void;
  onNavigate?: () => void;
  className?: string;
}

export function AdminSidebar({
  navigation,
  collapsed = false,
  logoSrc = "/logo.svg",
  onLogout,
  onNavigate,
  className,
}: AdminSidebarProps) {
  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border bg-card/80 backdrop-blur-xl",
        collapsed ? "w-20" : "w-72",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-20 items-center border-b border-border px-5",
          collapsed && "justify-center px-3",
        )}
      >
        <Link
          href="/admin"
          className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
          onClick={onNavigate}
        >
          <span className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-primary/10">
            <Image
              src={logoSrc}
              alt="CHD Insight AI"
              fill
              sizes="40px"
              className="object-contain p-1"
              priority
            />
          </span>
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight text-foreground">
                CHD Insight AI
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                Admin Console
              </span>
            </span>
          ) : null}
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        {!collapsed ? (
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Management
          </p>
        ) : null}
        <SidebarNavigation
          items={navigation}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      </div>

      {onLogout ? (
        <div className="border-t border-border p-3">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="w-full"
                  onClick={onLogout}
                  aria-label="Sign out"
                >
                  <FiLogOut aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Sign out</TooltipContent>
            </Tooltip>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start text-muted-foreground"
              onClick={onLogout}
            >
              <FiLogOut aria-hidden="true" />
              Sign out
            </Button>
          )}
        </div>
      ) : null}
    </aside>
  );
}
