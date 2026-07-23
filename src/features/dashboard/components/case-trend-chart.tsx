"use client";

import { BiLineChart } from "react-icons/bi";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/lib/utils";

import type { CaseTrendPoint } from "../types/dashboard.types";

interface CaseTrendChartProps {
  data: CaseTrendPoint[];
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

const tooltipStyle = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "0.75rem",
  color: "hsl(var(--card-foreground))",
  boxShadow: "0 10px 25px hsl(var(--foreground) / 0.08)",
};

export function CaseTrendChart({
  data,
  isLoading = false,
  error,
  className,
}: CaseTrendChartProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-sm",
        className,
      )}
      aria-labelledby="case-trend-title"
    >
      <div>
        <h2 id="case-trend-title" className="text-base font-semibold text-card-foreground">
          Case and analysis trend
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Submitted cases and completed clinical analyses over time.
        </p>
      </div>

      <div className="mt-5 h-80" aria-live="polite">
        {isLoading ? (
          <div className="h-full animate-pulse rounded-xl bg-muted/70" />
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-destructive/30 bg-destructive/5 px-6 text-center" role="alert">
            <BiLineChart className="size-9 text-destructive" aria-hidden="true" />
            <p className="mt-3 font-medium text-foreground">Unable to load trend data</p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 text-center">
            <BiLineChart className="size-9 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 font-medium text-foreground">No trend data available</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Data will appear after cases are submitted in this period.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="totalCasesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                minTickGap={24}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "hsl(var(--border))" }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
              <Area
                type="monotone"
                dataKey="totalCases"
                name="Cases submitted"
                stroke="hsl(var(--chart-1))"
                fill="url(#totalCasesGradient)"
                strokeWidth={2}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="completedAnalyses"
                name="Analyses completed"
                stroke="hsl(var(--chart-2))"
                fill="url(#completedGradient)"
                strokeWidth={2}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

export default CaseTrendChart;
