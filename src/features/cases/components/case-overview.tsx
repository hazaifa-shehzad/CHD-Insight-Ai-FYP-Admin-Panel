"use client";

import { motion } from "motion/react";
import {
  HiOutlineCalendarDays,
  HiOutlineChartBarSquare,
  HiOutlineClipboardDocumentCheck,
  HiOutlineExclamationTriangle,
  HiOutlineIdentification,
  HiOutlinePhoto,
  HiOutlineUserCircle,
} from "react-icons/hi2";

import { useCase } from "@/features/cases/hooks/use-cases";
import type { CaseStatus } from "@/features/cases/types/case.types";

interface CaseOverviewProps {
  caseId: string;
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const formatDate = (value?: string | null) =>
  value ? dateFormatter.format(new Date(value)) : "Not available";

const formatStatus = (status: string) =>
  status.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());

const statusClasses: Record<CaseStatus, string> = {
  submitted: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  processing:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  completed:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  failed: "border-destructive/20 bg-destructive/10 text-destructive",
  archived: "border-border bg-muted text-muted-foreground",
};

function OverviewSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading case overview" aria-busy="true">
      <div className="h-28 animate-pulse rounded-3xl bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-3xl bg-muted" />
    </div>
  );
}

export function CaseOverview({ caseId }: CaseOverviewProps) {
  const caseQuery = useCase(caseId);

  if (caseQuery.isLoading) return <OverviewSkeleton />;

  if (caseQuery.isError) {
    return (
      <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6">
        <div className="flex items-start gap-3">
          <HiOutlineExclamationTriangle className="mt-0.5 size-6 text-destructive" />
          <div>
            <h2 className="font-semibold text-foreground">Unable to load case</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The case information could not be retrieved. Check the connection and try again.
            </p>
            <button
              type="button"
              onClick={() => void caseQuery.refetch()}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const caseDetails = caseQuery.data;
  if (!caseDetails) return null;

  const metrics = [
    {
      label: "Clinical completeness",
      value: `${Math.round(caseDetails.clinicalDataCompleteness * 100)}%`,
      icon: HiOutlineClipboardDocumentCheck,
    },
    {
      label: "Ultrasound images",
      value: caseDetails.ultrasoundImageCount.toLocaleString(),
      icon: HiOutlinePhoto,
    },
    {
      label: "Gestational age",
      value: caseDetails.gestationalAgeWeeks
        ? `${caseDetails.gestationalAgeWeeks} weeks`
        : "Not provided",
      icon: HiOutlineCalendarDays,
    },
    {
      label: "Data source",
      value: formatStatus(caseDetails.dataSource),
      icon: HiOutlineChartBarSquare,
    },
  ];

  return (
    <div className="space-y-5">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
      >
        <div className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
              <HiOutlineIdentification className="size-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-semibold tracking-tight text-foreground">
                  {caseDetails.referenceCode}
                </h1>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[caseDetails.status]}`}
                >
                  {formatStatus(caseDetails.status)}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Case reference {caseDetails.caseReference} · Submitted {formatDate(caseDetails.submittedAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3">
            <HiOutlineUserCircle className="size-6 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">{caseDetails.doctor.name}</p>
              <p className="text-xs text-muted-foreground">
                {caseDetails.doctor.specialty ?? caseDetails.doctor.email}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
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

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="rounded-3xl border border-border bg-card p-6 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <HiOutlineChartBarSquare className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Analysis summary</h2>
            <p className="text-sm text-muted-foreground">
              Read-only monitoring information from the linked analysis.
            </p>
          </div>
        </div>

        {caseDetails.analysis ? (
          <dl className="mt-5 grid gap-4 rounded-2xl border border-border bg-muted/30 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Status
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {formatStatus(caseDetails.analysis.status)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Predicted class
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {caseDetails.analysis.predictedClass ?? "Pending"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Confidence
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {caseDetails.analysis.confidence == null
                  ? "Pending"
                  : `${(caseDetails.analysis.confidence * 100).toFixed(1)}%`}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Completed
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {formatDate(caseDetails.analysis.completedAt)}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-border p-8 text-center">
            <p className="text-sm font-medium text-foreground">No analysis is linked yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              The analysis summary will appear when processing has been requested.
            </p>
          </div>
        )}

        {caseDetails.failureReason ? (
          <div className="mt-4 flex gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
            <HiOutlineExclamationTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-medium text-foreground">Processing issue</p>
              <p className="mt-1 text-sm text-muted-foreground">{caseDetails.failureReason}</p>
            </div>
          </div>
        ) : null}
      </motion.section>
    </div>
  );
}
