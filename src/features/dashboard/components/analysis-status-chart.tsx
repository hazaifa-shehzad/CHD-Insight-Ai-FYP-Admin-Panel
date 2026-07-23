"use client";

import { BiPieChartAlt2 } from "react-icons/bi";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { cn } from "@/lib/utils";

import type {
  AnalysisStatus,
  AnalysisStatusDatum,
} from "../types/dashboard.types";

interface AnalysisStatusChartProps {
  data: AnalysisStatusDatum[];
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

const statusColors: Record<AnalysisStatus, string> = {
  completed: "hsl(var(--chart-1))",
  processing: "hsl(var(--chart-2))",
  queued: "hsl(var(--chart-3))",
  failed: "hsl(var(--destructive))",
};

export function AnalysisStatusChart({
  data,
  isLoading = false,
  error,
  className,
}: AnalysisStatusChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
      aria-labelledby="analysis-status-title"
    >
      <h2 id="analysis-status-title" className="text-base font-semibold text-card-foreground">
        Analysis status
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Current distribution across the analysis workflow.
      </p>

      <div className="relative mt-4 h-72" aria-live="polite">
        {isLoading ? (
          <div className="mx-auto mt-8 size-48 animate-pulse rounded-full bg-muted" />
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 text-center" role="alert">
            <BiPieChartAlt2 className="size-9 text-destructive" />
            <p className="mt-3 font-medium text-foreground">Unable to load analysis status</p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          </div>
        ) : total === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 text-center">
            <BiPieChartAlt2 className="size-9 text-muted-foreground" />
            <p className="mt-3 font-medium text-foreground">No analysis activity</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Status data will appear when analyses are created.
            </p>
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="hsl(var(--card))"
                  strokeWidth={3}
                >
                  {data.map((item) => (
                    <Cell key={item.status} fill={statusColors[item.status]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [Number(value).toLocaleString(), "Analyses"]}
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.75rem",
                    color: "hsl(var(--card-foreground))",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-x-0 top-[5.9rem] text-center">
              <p className="text-2xl font-semibold text-card-foreground">
                {total.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default AnalysisStatusChart;
