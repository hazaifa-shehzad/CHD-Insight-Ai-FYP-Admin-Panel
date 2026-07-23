"use client";

import CountUp from "react-countup";
import { motion } from "motion/react";
import {
  HiOutlineChartBarSquare,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { useAiModel } from "@/features/ai-model/hooks/use-ai-model";

export function ModelMetrics() {
  const modelQuery = useAiModel();

  if (modelQuery.isLoading) {
    return (
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="h-6 w-44 animate-pulse rounded bg-muted" />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (modelQuery.isError) {
    return (
      <section className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6">
        <div className="flex items-start gap-3">
          <HiOutlineExclamationTriangle className="mt-0.5 size-5 text-destructive" />
          <div>
            <h2 className="font-semibold text-foreground">Metrics unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Validation metrics could not be loaded.
            </p>
            <button
              type="button"
              onClick={() => void modelQuery.refetch()}
              className="mt-4 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const metrics = modelQuery.data?.metrics ?? [];
  const chartData = metrics.map((metric) => ({
    metric: metric.label,
    value: Number((metric.value * 100).toFixed(2)),
  }));

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
          <HiOutlineChartBarSquare className="size-5" />
        </div>
        <div>
          <h2 className="font-semibold text-foreground">Validation metrics</h2>
          <p className="text-sm text-muted-foreground">
            Read-only performance values from the latest approved validation run.
          </p>
        </div>
      </div>

      {metrics.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-sm font-medium text-foreground">No metrics available</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Validation metrics have not been published for this model version.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2">
            {metrics.map((metric, index) => (
              <motion.article
                key={metric.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.035 }}
                className="rounded-2xl border border-border bg-muted/25 p-5"
              >
                <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                  <CountUp
                    end={metric.value * 100}
                    decimals={1}
                    duration={0.8}
                    suffix="%"
                    preserveValue
                  />
                </p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  {metric.description}
                </p>
              </motion.article>
            ))}
          </div>

          <div className="rounded-2xl border border-border p-4">
            <div className="h-[340px] w-full" role="img" aria-label="AI model validation radar chart">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData} outerRadius="72%">
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis
                    dataKey="metric"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                  />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toFixed(1)}%`, "Score"]}
                    contentStyle={{
                      background: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.75rem",
                      color: "hsl(var(--popover-foreground))",
                    }}
                  />
                  <Radar
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.18}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </motion.section>
  );
}
