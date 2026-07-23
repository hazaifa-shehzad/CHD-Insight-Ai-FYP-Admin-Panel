"use client";

import * as React from "react";
import Link from "next/link";
import { FiLogOut } from "react-icons/fi";

import {
  SidebarNavigation,
  type AdminNavigationItem,
} from "@/components/layout/sidebar-navigation";
import { BrandLogo } from "@/components/shared/brand-logo";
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
  logoSrc = "/logo-brand-dark-v2.png",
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
          <BrandLogo
            src={logoSrc}
            compact={collapsed}
            className={collapsed ? "size-10" : "w-52"}
            eager
          />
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
