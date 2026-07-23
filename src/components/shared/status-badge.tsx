import * as React from "react";
import { FiCircle } from "react-icons/fi";

import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { cn } from "@/components/ui/button";

export type StatusTone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

const toneVariants: Record<StatusTone, BadgeVariant> = {
  neutral: "secondary",
  info: "default",
  success: "success",
  warning: "warning",
  danger: "destructive",
};

const statusToneMap: Record<string, StatusTone> = {
  active: "success",
  completed: "success",
  available: "success",
  resolved: "success",
  healthy: "success",
  pending: "warning",
  processing: "info",
  in_progress: "info",
  reviewing: "info",
  inactive: "neutral",
  draft: "neutral",
  archived: "neutral",
  failed: "danger",
  rejected: "danger",
  suspended: "danger",
  unavailable: "danger",
};

function formatStatus(status: string) {
  return status
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export interface StatusBadgeProps
  extends Omit<React.ComponentProps<typeof Badge>, "variant"> {
  status: string;
  label?: string;
  tone?: StatusTone;
  showDot?: boolean;
}

export function StatusBadge({
  status,
  label,
  tone,
  showDot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const resolvedTone = tone ?? statusToneMap[status.toLowerCase()] ?? "neutral";

  return (
    <Badge
      variant={toneVariants[resolvedTone]}
      className={cn("capitalize", className)}
      {...props}
    >
      {showDot ? (
        <FiCircle
          className="size-1.5 fill-current"
          aria-hidden="true"
        />
      ) : null}
      {label ?? formatStatus(status)}
    </Badge>
  );
}
