"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "motion/react";
import {
  HiOutlineChatBubbleLeftRight,
  HiOutlineExclamationTriangle,
  HiOutlineLightBulb,
  HiOutlineStar,
  HiOutlineXMark,
} from "react-icons/hi2";

import { useFeedbackItem } from "@/features/feedback/hooks/use-feedback";

interface FeedbackDetailsDrawerProps {
  feedbackId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const formatLabel = (value: string) =>
  value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());

export function FeedbackDetailsDrawer({
  feedbackId,
  open,
  onOpenChange,
}: FeedbackDetailsDrawerProps) {
  const feedbackQuery = useFeedbackItem(feedbackId ?? "", open && Boolean(feedbackId));

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/75 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-border bg-card shadow-2xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <div>
              <Dialog.Title className="font-semibold text-foreground">Feedback details</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">
                Read-only doctor feedback and linked clinical context.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Close feedback details"
              >
                <HiOutlineXMark className="size-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            {feedbackQuery.isLoading ? (
              <div className="space-y-4" aria-label="Loading feedback details" aria-busy="true">
                <div className="h-28 animate-pulse rounded-2xl bg-muted" />
                <div className="h-52 animate-pulse rounded-2xl bg-muted" />
                <div className="h-36 animate-pulse rounded-2xl bg-muted" />
              </div>
            ) : null}

            {feedbackQuery.isError ? (
              <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5">
                <div className="flex items-start gap-3">
                  <HiOutlineExclamationTriangle className="mt-0.5 size-5 text-destructive" />
                  <div>
                    <p className="font-medium text-foreground">Unable to load feedback</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      The selected feedback item could not be retrieved.
                    </p>
                    <button
                      type="button"
                      onClick={() => void feedbackQuery.refetch()}
                      className="mt-4 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {feedbackQuery.data ? (
              <motion.div
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                <section className="rounded-2xl border border-border bg-muted/25 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {feedbackQuery.data.referenceCode}
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-foreground">
                        {feedbackQuery.data.doctor.name}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {feedbackQuery.data.doctor.specialty ?? feedbackQuery.data.doctor.email}
                      </p>
                    </div>
                    <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                      {formatLabel(feedbackQuery.data.status)}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-1" aria-label={`${feedbackQuery.data.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }, (_, index) => (
                      <HiOutlineStar
                        key={index}
                        className={`size-5 ${index < feedbackQuery.data.rating ? "fill-current text-amber-500" : "text-muted-foreground/30"}`}
                      />
                    ))}
                  </div>

                  <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Category
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {formatLabel(feedbackQuery.data.category)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Submitted
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {dateFormatter.format(new Date(feedbackQuery.data.submittedAt))}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Case
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {feedbackQuery.data.caseReference ?? "Not linked"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Analysis
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {feedbackQuery.data.analysisReference ?? "Not linked"}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-2">
                    <HiOutlineChatBubbleLeftRight className="size-5 text-primary" />
                    <h3 className="font-semibold text-foreground">Doctor comment</h3>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                    {feedbackQuery.data.comment}
                  </p>
                </section>

                {feedbackQuery.data.suggestedImprovement ? (
                  <section className="rounded-2xl border border-primary/15 bg-primary/5 p-5">
                    <div className="flex items-center gap-2">
                      <HiOutlineLightBulb className="size-5 text-primary" />
                      <h3 className="font-semibold text-foreground">Suggested improvement</h3>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                      {feedbackQuery.data.suggestedImprovement}
                    </p>
                  </section>
                ) : null}

                <section className="rounded-2xl border border-border p-5">
                  <h3 className="font-semibold text-foreground">Linked model context</h3>
                  <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Model version
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {feedbackQuery.data.modelVersion ?? "Not available"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Predicted class
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {feedbackQuery.data.predictedClass ?? "Not available"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Confidence
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {feedbackQuery.data.confidence == null
                          ? "Not available"
                          : `${(feedbackQuery.data.confidence * 100).toFixed(1)}%`}
                      </dd>
                    </div>
                  </dl>
                </section>
              </motion.div>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
