import type { IconType } from "react-icons";
import {
  FiActivity,
  FiCpu,
  FiHome,
  FiMessageSquare,
  FiSettings,
  FiUsers,
} from "react-icons/fi";
import { MdOutlineMonitorHeart } from "react-icons/md";

import type { Permission } from "@/lib/auth/permissions";

export interface NavigationItem {
  label: string;
  href: string;
  icon: IconType;
  permission: Permission;
}

export const adminNavigation: readonly NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: FiHome,
    permission: "dashboard:view",
  },
  {
    label: "Users & Roles",
    href: "/users",
    icon: FiUsers,
    permission: "users:view",
  },
  {
    label: "Cases",
    href: "/cases",
    icon: MdOutlineMonitorHeart,
    permission: "cases:view",
  },
  {
    label: "Analyses",
    href: "/analyses",
    icon: FiActivity,
    permission: "analyses:view",
  },
  {
    label: "AI Model",
    href: "/ai-model",
    icon: FiCpu,
    permission: "model:view",
  },
  {
    label: "Doctor Feedback",
    href: "/feedback",
    icon: FiMessageSquare,
    permission: "feedback:view",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: FiSettings,
    permission: "settings:view",
  },
] as const;
