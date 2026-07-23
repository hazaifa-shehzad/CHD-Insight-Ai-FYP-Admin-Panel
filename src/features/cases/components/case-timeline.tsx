"use client";

import { motion } from "motion/react";
import {
  HiOutlineArrowPath,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";

import { useCaseTimeline } from "@/features/cases/hooks/use-cases";
import type { CaseTimelineEventType } from "@/features/cases/types/case.types";

interface CaseTimelineProps {
  caseId: string;
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const eventIconMap = {
  created: HiOutlineClock,
  "clinical-data-added": HiOutlineCheckCircle,
  "images-uploaded": HiOutlineCheckCircle,
  "analysis-started": HiOutlineArrowPath,
  "analysis-completed": HiOutlineCheckCircle,
  "analysis-failed": HiOutlineExclamationTriangle,
  "status-changed": HiOutlineClock,
} satisfies Record<CaseTimelineEventType, typeof HiOutlineClock>;

export function CaseTimeline({ caseId }: CaseTimelineProps) {
  const timelineQuery = useCaseTimeline(caseId);

  if (timelineQuery.isLoading) {
    return (
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 space-y-5" aria-label="Loading case timeline" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex gap-4">
              <div className="size-10 shrink-0 animate-pulse rounded-full bg-muted" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (timelineQuery.isError) {
    return (
      <section className="rounded-3xl border border-destructive/20 bg-destructive/5 p-6">
        <div className="flex items-start gap-3">
          <HiOutlineExclamationTriangle className="mt-0.5 size-5 text-destructive" />
          <div>
            <h2 className="font-semibold text-foreground">Timeline unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The case activity could not be loaded.
            </p>
            <button
              type="button"
              onClick={() => void timelineQuery.refetch()}
              className="mt-4 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const events = timelineQuery.data ?? [];

  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      <div>
        <h2 className="font-semibold text-foreground">Case timeline</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Operational history for this clinical case.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center">
          <HiOutlineClock className="mx-auto size-7 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">No timeline events yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Case activity will appear here when events are recorded.
          </p>
        </div>
      ) : (
        <ol className="mt-6 space-y-0">
          {events.map((event, index) => {
            const Icon = eventIconMap[event.type];
            const isLast = index === events.length - 1;

            return (
              <motion.li
                key={event.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.035 }}
                className="relative flex gap-4 pb-6 last:pb-0"
              >
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-5 top-10 h-[calc(100%-1.5rem)] w-px bg-border"
                  />
                ) : null}
                <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-primary/20 bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 pt-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="text-sm font-semibold text-foreground">{event.title}</h3>
                    <time className="text-xs text-muted-foreground">
                      {dateFormatter.format(new Date(event.occurredAt))}
                    </time>
                  </div>
                  {event.description ? (
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {event.description}
                    </p>
                  ) : null}
                  {event.actorName ? (
                    <p className="mt-1 text-xs text-muted-foreground">By {event.actorName}</p>
                  ) : null}
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
