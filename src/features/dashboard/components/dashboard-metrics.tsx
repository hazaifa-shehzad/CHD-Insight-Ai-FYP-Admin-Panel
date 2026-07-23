"use client";

import { motion } from "motion/react";
import CountUp from "react-countup";
import {
  BiAnalyse,
  BiErrorCircle,
  BiFolderOpen,
  BiGroup,
  BiTrendingDown,
  BiTrendingUp,
} from "react-icons/bi";
import type { IconType } from "react-icons";

import { cn } from "@/lib/utils";

import type {
  DashboardMetric,
  DashboardMetricKey,
} from "../types/dashboard.types";

interface DashboardMetricsProps {
  metrics: DashboardMetric[];
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

const metricIcons: Record<DashboardMetricKey, IconType> = {
  total_cases: BiFolderOpen,
  completed_analyses: BiAnalyse,
  active_doctors: BiGroup,
  failed_analyses: BiErrorCircle,
};

function MetricSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="h-3 w-28 animate-pulse rounded-full bg-muted" />
          <div className="h-8 w-20 animate-pulse rounded-lg bg-muted" />
          <div className="h-3 w-36 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="size-11 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}

export function DashboardMetrics({
  metrics,
  isLoading = false,
  error,
  className,
}: DashboardMetricsProps) {
  if (isLoading) {
    return (
      <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
        {Array.from({ length: 4 }, (_, index) => (
          <MetricSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error || metrics.length === 0) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-sm",
          className,
        )}
        role={error ? "alert" : undefined}
      >
        <BiErrorCircle className="mx-auto size-9 text-muted-foreground" />
        <p className="mt-3 font-medium text-foreground">
          {error ? "Unable to load dashboard metrics" : "No metrics available"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {error ?? "Metrics will appear when dashboard activity is available."}
        </p>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {metrics.map((metric, index) => {
        const Icon = metricIcons[metric.key];
        const change = metric.changePercentage;
        const isPositive = typeof change === "number" && change > 0;
        const isNegative = typeof change === "number" && change < 0;

        return (
          <motion.article
            key={metric.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.04 }}
            className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-muted-foreground">
                  {metric.label}
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-card-foreground">
                  <CountUp
                    end={metric.value}
                    duration={0.9}
                    separator=","
                    preserveValue
                  />
                </p>
              </div>
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-4 flex min-h-5 items-center gap-2 text-xs">
              {typeof change === "number" ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold",
                    isNegative
                      ? "bg-destructive/10 text-destructive"
                      : isPositive
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground",
                  )}
                >
                  {isPositive ? (
                    <BiTrendingUp aria-hidden="true" />
                  ) : isNegative ? (
                    <BiTrendingDown aria-hidden="true" />
                  ) : null}
                  {Math.abs(change).toFixed(1)}%
                </span>
              ) : null}
              <span className="truncate text-muted-foreground">
                {metric.helperText ?? "Compared with the previous period"}
              </span>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

export default DashboardMetrics;
