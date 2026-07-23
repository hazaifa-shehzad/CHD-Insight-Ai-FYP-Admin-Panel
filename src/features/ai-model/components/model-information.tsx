"use client";

import { motion } from "motion/react";
import {
  HiOutlineBeaker,
  HiOutlineCalendarDays,
  HiOutlineCircleStack,
  HiOutlineCpuChip,
  HiOutlineExclamationTriangle,
  HiOutlineShieldCheck,
} from "react-icons/hi2";

import { useAiModel } from "@/features/ai-model/hooks/use-ai-model";
import type { AiModelStatus } from "@/features/ai-model/types/ai-model.types";

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

const statusClasses: Record<AiModelStatus, string> = {
  active:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  validation:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  inactive: "border-border bg-muted text-muted-foreground",
};

const formatLabel = (value: string) =>
  value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());

export function ModelInformation() {
  const modelQuery = useAiModel();

  if (modelQuery.isLoading) {
    return (
      <section
        className="rounded-3xl border border-border bg-card p-6 shadow-sm"
        aria-label="Loading model information"
        aria-busy="true"
      >
        <div className="h-8 w-52 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (modelQuery.isError) {
    return (
      <section className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6">
        <div className="flex items-start gap-3">
          <HiOutlineExclamationTriangle className="mt-0.5 size-6 text-destructive" />
          <div>
            <h2 className="font-semibold text-foreground">Model information unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The approved AI model metadata could not be retrieved.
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

  const model = modelQuery.data;
  if (!model) return null;

  const information = [
    {
      label: "Architecture",
      value: model.architecture,
      icon: HiOutlineCpuChip,
    },
    {
      label: "Clinical task",
      value: model.task,
      icon: HiOutlineBeaker,
    },
    {
      label: "Training dataset",
      value: model.trainingDataset,
      icon: HiOutlineCircleStack,
    },
    {
      label: "Validation cohort",
      value: `${model.validationCohortSize.toLocaleString()} cases`,
      icon: HiOutlineShieldCheck,
    },
    {
      label: "Released",
      value: dateFormatter.format(new Date(model.releasedAt)),
      icon: HiOutlineCalendarDays,
    },
    {
      label: "Last validated",
      value: dateFormatter.format(new Date(model.lastValidatedAt)),
      icon: HiOutlineCalendarDays,
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
            <HiOutlineCpuChip className="size-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">{model.name}</h1>
              <span
                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[model.status]}`}
              >
                {formatLabel(model.status)}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Version {model.version} · Read-only production model information
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {model.modalities.map((modality) => (
            <span
              key={modality}
              className="rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
            >
              {formatLabel(modality)}
            </span>
          ))}
        </div>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {information.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.035 }}
              className="rounded-2xl border border-border bg-muted/25 p-4"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="size-4 text-primary" />
                <dt className="text-xs font-medium uppercase tracking-wide">{item.label}</dt>
              </div>
              <dd className="mt-2 text-sm font-semibold leading-6 text-foreground">{item.value}</dd>
            </motion.div>
          );
        })}
      </dl>

      <div className="mt-6 flex gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
        <HiOutlineShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">Clinical-use notice</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {model.clinicalDisclaimer}
          </p>
        </div>
      </div>
    </motion.section>
  );
}
