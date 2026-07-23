import * as React from "react";

import { cn } from "@/components/ui/button";

export type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "warning"
  | "destructive"
  | "outline";

const badgeVariants: Record<BadgeVariant, string> = {
  default: "border-transparent bg-primary/10 text-primary",
  secondary: "border-transparent bg-secondary text-secondary-foreground",
  success:
    "border-transparent bg-success/10 text-success",
  warning:
    "border-transparent bg-warning/10 text-warning",
  destructive:
    "border-transparent bg-destructive/10 text-destructive",
  outline: "border-border bg-background text-foreground",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none",
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
