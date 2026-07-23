"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  HiOutlineCheckBadge,
  HiOutlineExclamationTriangle,
  HiOutlineSquares2X2,
} from "react-icons/hi2";

import { useAiModel } from "@/features/ai-model/hooks/use-ai-model";
import type { SupportedChdClass } from "@/features/ai-model/types/ai-model.types";

type ClassFilter = "all" | SupportedChdClass["category"];

export function SupportedClasses() {
  const modelQuery = useAiModel();
  const [filter, setFilter] = useState<ClassFilter>("all");

  const filteredClasses = useMemo(() => {
    const classes = modelQuery.data?.supportedClasses ?? [];
    return filter === "all" ? classes : classes.filter((item) => item.category === filter);
  }, [filter, modelQuery.data?.supportedClasses]);

  if (modelQuery.isLoading) {
    return (
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="h-6 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-36 animate-pulse rounded-2xl bg-muted" />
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
            <h2 className="font-semibold text-foreground">Supported classes unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The model class registry could not be loaded.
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

  const filters: Array<{ value: ClassFilter; label: string }> = [
    { value: "all", label: "All classes" },
    { value: "chd", label: "CHD classes" },
    { value: "non-chd", label: "Non-CHD" },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <HiOutlineSquares2X2 className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Supported classes</h2>
            <p className="text-sm text-muted-foreground">
              Diagnostic classes recognized by the approved model version.
            </p>
          </div>
        </div>

        <div className="inline-flex w-fit rounded-xl border border-border bg-muted/30 p-1" role="group" aria-label="Filter supported classes">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                filter === item.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filteredClasses.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border p-10 text-center">
          <p className="text-sm font-medium text-foreground">No supported classes found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            No classes match the selected category.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredClasses.map((supportedClass, index) => (
            <motion.article
              key={supportedClass.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.035 }}
              className="rounded-2xl border border-border bg-muted/25 p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <HiOutlineCheckBadge className="size-5" />
                </div>
                <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  {supportedClass.code}
                </span>
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{supportedClass.name}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {supportedClass.description}
              </p>
            </motion.article>
          ))}
        </div>
      )}
    </motion.section>
  );
}
