"use client";

import { BiBarChartAlt2 } from "react-icons/bi";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/lib/utils";

import type { OutcomeDistributionDatum } from "../types/dashboard.types";

interface OutcomeDistributionChartProps {
  data: OutcomeDistributionDatum[];
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

export function OutcomeDistributionChart({
  data,
  isLoading = false,
  error,
  className,
}: OutcomeDistributionChartProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
      aria-labelledby="outcome-distribution-title"
    >
      <h2
        id="outcome-distribution-title"
        className="text-base font-semibold text-card-foreground"
      >
        Outcome distribution
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Read-only summary of finalized model outcomes.
      </p>

      <div className="mt-4 h-72" aria-live="polite">
        {isLoading ? (
          <div className="h-full animate-pulse rounded-xl bg-muted/70" />
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 text-center" role="alert">
            <BiBarChartAlt2 className="size-9 text-destructive" />
            <p className="mt-3 font-medium text-foreground">Unable to load outcome data</p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 text-center">
            <BiBarChartAlt2 className="size-9 text-muted-foreground" />
            <p className="mt-3 font-medium text-foreground">No outcomes available</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Completed analysis outcomes will be summarized here.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted) / 0.45)" }}
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.75rem",
                  color: "hsl(var(--card-foreground))",
                }}
              />
              <Bar
                dataKey="value"
                name="Cases"
                fill="hsl(var(--chart-1))"
                radius={[8, 8, 0, 0]}
                maxBarSize={58}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

export default OutcomeDistributionChart;
