"use client";

import { motion } from "motion/react";
import { BiCheckCircle, BiErrorCircle, BiPulse } from "react-icons/bi";

import { cn } from "@/lib/utils";

import type {
  ServiceStatus,
  SystemStatusSummaryData,
} from "../types/dashboard.types";

interface SystemStatusSummaryProps {
  data?: SystemStatusSummaryData;
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

const statusLabels: Record<ServiceStatus, string> = {
  operational: "Operational",
  degraded: "Degraded",
  unavailable: "Unavailable",
};

function statusClass(status: ServiceStatus): string {
  if (status === "unavailable") return "bg-destructive text-destructive-foreground";
  if (status === "degraded") return "bg-secondary text-secondary-foreground";
  return "bg-primary text-primary-foreground";
}

function statusDotClass(status: ServiceStatus): string {
  if (status === "unavailable") return "bg-destructive";
  if (status === "degraded") return "bg-secondary-foreground";
  return "bg-primary";
}

export function SystemStatusSummary({
  data,
  isLoading = false,
  error,
  className,
}: SystemStatusSummaryProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
      aria-labelledby="system-status-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="system-status-title" className="font-semibold text-card-foreground">
            System status summary
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Basic availability of essential admin dependencies.
          </p>
        </div>
        <BiPulse className="size-6 shrink-0 text-primary" aria-hidden="true" />
      </div>

      {isLoading ? (
        <div className="mt-5 space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : error || !data ? (
        <div className="mt-5 rounded-xl border border-dashed border-border bg-muted/30 p-5 text-center" role={error ? "alert" : undefined}>
          <BiErrorCircle className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-2 font-medium text-foreground">Status unavailable</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {error ?? "The latest dependency status could not be loaded."}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-muted/45 p-4">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "grid size-9 place-items-center rounded-full",
                  statusClass(data.overallStatus),
                )}
              >
                {data.overallStatus === "operational" ? (
                  <BiCheckCircle className="size-5" />
                ) : (
                  <BiErrorCircle className="size-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Overall status</p>
                <p className="text-xs text-muted-foreground">
                  {statusLabels[data.overallStatus]}
                </p>
              </div>
            </div>
          </div>

          <ul className="mt-3 divide-y divide-border">
            {data.services.map((service, index) => (
              <motion.li
                key={service.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {service.label}
                  </p>
                  {service.detail ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {service.detail}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-muted-foreground">
                  <span
                    className={cn("size-2 rounded-full", statusDotClass(service.status))}
                    aria-hidden="true"
                  />
                  {statusLabels[service.status]}
                </div>
              </motion.li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default SystemStatusSummary;
