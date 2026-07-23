"use client";

import { motion } from "motion/react";
import {
  HiOutlineChartBarSquare,
  HiOutlineCheckBadge,
  HiOutlineInformationCircle,
  HiOutlineShieldCheck,
} from "react-icons/hi2";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { AnalysisResult } from "@/features/analyses/types/analysis.types";

interface AnalysisResultSummaryProps {
  result: AnalysisResult | null | undefined;
  status: "queued" | "processing" | "completed" | "failed" | "cancelled";
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const riskClass = {
  low: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  moderate: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  high: "border-orange-500/20 bg-orange-500/10 text-orange-700 dark:text-orange-300",
  critical: "border-destructive/20 bg-destructive/10 text-destructive",
} satisfies Record<AnalysisResult["riskLevel"], string>;

export function AnalysisResultSummary({ result, status }: AnalysisResultSummaryProps) {
  if (!result) {
    return (
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <HiOutlineChartBarSquare className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Result summary</h2>
            <p className="text-sm text-muted-foreground">Read-only model output.</p>
          </div>
        </div>
        <div className="mt-5 rounded-2xl border border-dashed border-border p-10 text-center">
          <HiOutlineInformationCircle className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">No result available</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {status === "failed"
              ? "This processing attempt failed before a result was generated."
              : status === "cancelled"
                ? "This analysis was cancelled before completion."
                : "The result will appear when model processing is complete."}
          </p>
        </div>
      </section>
    );
  }

  const chartData = result.classProbabilities
    .map((item) => ({
      name: item.className,
      probability: Number((item.probability * 100).toFixed(2)),
    }))
    .sort((a, b) => b.probability - a.probability);

  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <HiOutlineCheckBadge className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Result summary</h2>
            <p className="text-sm text-muted-foreground">
              Generated {dateFormatter.format(new Date(result.generatedAt))}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold capitalize ${riskClass[result.riskLevel]}`}
        >
          {result.riskLevel} risk
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <motion.article
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-muted/30 p-5"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Predicted class
          </p>
          <p className="mt-2 text-lg font-semibold text-foreground">{result.predictedClass}</p>
        </motion.article>
        <motion.article
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="rounded-2xl border border-border bg-muted/30 p-5"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Confidence
          </p>
          <p className="mt-2 text-lg font-semibold text-foreground">
            {(result.confidence * 100).toFixed(1)}%
          </p>
        </motion.article>
        <motion.article
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-2xl border border-border bg-muted/30 p-5"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Explainability
          </p>
          <p className="mt-2 text-lg font-semibold text-foreground">
            {result.explainabilityAvailable ? "Available" : "Unavailable"}
          </p>
        </motion.article>
      </div>

      <div className="mt-6 rounded-2xl border border-border p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <HiOutlineChartBarSquare className="size-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Class probabilities</h3>
        </div>
        <div className="h-72 w-full" role="img" aria-label="Model class probability chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 16, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(value: number) => `${value}%`}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={118}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${Number(value).toFixed(2)}%`, "Probability"]}
                contentStyle={{
                  background: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.75rem",
                  color: "hsl(var(--popover-foreground))",
                }}
              />
              <Bar dataKey="probability" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-5 flex gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
        <HiOutlineShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
        <p className="text-sm leading-6 text-muted-foreground">{result.disclaimer}</p>
      </div>
    </section>
  );
}
