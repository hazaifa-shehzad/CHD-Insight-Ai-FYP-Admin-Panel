"use client";

import { motion } from "motion/react";
import {
  HiOutlineArrowPath,
  HiOutlineBolt,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineCpuChip,
  HiOutlineExclamationTriangle,
  HiOutlinePhoto,
} from "react-icons/hi2";

import { AnalysisResultSummary } from "@/features/analyses/components/analysis-result-summary";
import { RetryAnalysisDialog } from "@/features/analyses/components/retry-analysis-dialog";
import { useAnalysis } from "@/features/analyses/hooks/use-analyses";
import type { AnalysisStatus } from "@/features/analyses/types/analysis.types";

interface AnalysisOverviewProps {
  analysisId: string;
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const statusClasses: Record<AnalysisStatus, string> = {
  queued: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  processing:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  completed:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  failed: "border-destructive/20 bg-destructive/10 text-destructive",
  cancelled: "border-border bg-muted text-muted-foreground",
};

const formatLabel = (value: string) =>
  value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());

const formatDate = (value?: string | null) =>
  value ? dateFormatter.format(new Date(value)) : "Not available";

const formatDuration = (durationMs?: number | null) => {
  if (durationMs == null) return "In progress";
  const seconds = Math.round(durationMs / 1000);
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
};

export function AnalysisOverview({ analysisId }: AnalysisOverviewProps) {
  const analysisQuery = useAnalysis(analysisId);

  if (analysisQuery.isLoading) {
    return (
      <div className="space-y-5" aria-label="Loading analysis" aria-busy="true">
        <div className="h-32 animate-pulse rounded-3xl bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-3xl bg-muted" />
      </div>
    );
  }

  if (analysisQuery.isError) {
    return (
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6">
        <div className="flex items-start gap-3">
          <HiOutlineExclamationTriangle className="mt-0.5 size-6 text-destructive" />
          <div>
            <h2 className="font-semibold text-foreground">Unable to load analysis</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The analysis information could not be retrieved.
            </p>
            <button
              type="button"
              onClick={() => void analysisQuery.refetch()}
              className="mt-4 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const analysis = analysisQuery.data;
  if (!analysis) return null;

  const overviewMetrics = [
    {
      label: "Model version",
      value: analysis.modelVersion,
      icon: HiOutlineCpuChip,
    },
    {
      label: "Modality",
      value: formatLabel(analysis.modality),
      icon: HiOutlinePhoto,
    },
    {
      label: "Processing time",
      value: formatDuration(analysis.durationMs),
      icon: HiOutlineClock,
    },
    {
      label: "Retry attempts",
      value: analysis.retryCount.toString(),
      icon: HiOutlineArrowPath,
    },
  ];

  return (
    <div className="space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
              <HiOutlineBolt className="size-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-semibold tracking-tight text-foreground">
                  {analysis.referenceCode}
                </h1>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[analysis.status]}`}
                >
                  {formatLabel(analysis.status)}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Case {analysis.case.referenceCode} · Queued {formatDate(analysis.queuedAt)}
              </p>
            </div>
          </div>
          {analysis.status === "failed" ? (
            <RetryAnalysisDialog
              analysisId={analysis.id}
              analysisReference={analysis.referenceCode}
            />
          ) : null}
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewMetrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.article
              key={metric.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">{metric.label}</p>
                <Icon className="size-5 text-primary" />
              </div>
              <p className="mt-3 text-lg font-semibold text-foreground">{metric.value}</p>
            </motion.article>
          );
        })}
      </div>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div>
          <h2 className="font-semibold text-foreground">Processing stages</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Current state of each approved inference stage.
          </p>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {analysis.processingStages.map((stage) => {
            const StageIcon =
              stage.status === "completed"
                ? HiOutlineCheckCircle
                : stage.status === "failed"
                  ? HiOutlineExclamationTriangle
                  : stage.status === "running"
                    ? HiOutlineArrowPath
                    : HiOutlineClock;

            return (
              <div key={stage.name} className="rounded-2xl border border-border bg-muted/25 p-4">
                <div className="flex items-start gap-3">
                  <StageIcon
                    className={`mt-0.5 size-5 shrink-0 ${stage.status === "failed" ? "text-destructive" : "text-primary"} ${stage.status === "running" ? "animate-spin" : ""}`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{stage.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatLabel(stage.status)} · {formatDate(stage.completedAt ?? stage.startedAt)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {analysis.failureReason ? (
          <div className="mt-5 flex gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
            <HiOutlineExclamationTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-medium text-foreground">Failure reason</p>
              <p className="mt-1 text-sm text-muted-foreground">{analysis.failureReason}</p>
            </div>
          </div>
        ) : null}
      </section>

      <AnalysisResultSummary result={analysis.result} status={analysis.status} />
    </div>
  );
}
