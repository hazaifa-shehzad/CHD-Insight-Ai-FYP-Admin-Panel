"use client";

import * as React from "react";

import { AdminSidebar } from "@/components/layout/admin-sidebar";
import type { AdminNavigationItem } from "@/components/layout/sidebar-navigation";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";

export interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navigation?: AdminNavigationItem[];
  logoSrc?: string;
  onLogout?: () => void;
}

export function MobileSidebar({
  open,
  onOpenChange,
  navigation,
  logoSrc,
  onLogout,
}: MobileSidebarProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[min(88vw,18rem)] p-0">
        <SheetTitle className="sr-only">Admin navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Navigate between CHD Insight AI administration modules.
        </SheetDescription>
        <AdminSidebar
          navigation={navigation}
          logoSrc={logoSrc}
          onLogout={onLogout}
          onNavigate={() => onOpenChange(false)}
          className="w-full border-r-0"
        />
      </SheetContent>
    </Sheet>
  );
}
