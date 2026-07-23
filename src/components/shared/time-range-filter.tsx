"use client";

import * as React from "react";
import { FiCalendar } from "react-icons/fi";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const timeRangeOptions = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "1y", label: "Last 12 months" },
] as const;

export type TimeRangeValue = (typeof timeRangeOptions)[number]["value"];

export interface TimeRangeFilterProps {
  value: TimeRangeValue;
  onValueChange: (value: TimeRangeValue) => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function TimeRangeFilter({
  value,
  onValueChange,
  disabled = false,
  className,
  ariaLabel = "Select time range",
}: TimeRangeFilterProps) {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(nextValue) =>
        onValueChange(nextValue as TimeRangeValue)
      }
    >
      <SelectTrigger
        className={className}
        aria-label={ariaLabel}
      >
        <span className="flex items-center gap-2">
          <FiCalendar className="size-4 text-muted-foreground" aria-hidden="true" />
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent align="end">
        {timeRangeOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
