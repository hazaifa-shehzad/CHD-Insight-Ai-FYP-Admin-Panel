"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { HiOutlineArrowPath, HiOutlineExclamationTriangle } from "react-icons/hi2";
import { toast } from "sonner";
import { z } from "zod";

import { useRetryAnalysis } from "@/features/analyses/hooks/use-analyses";

const retryAnalysisSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(300, "Reason must be 300 characters or fewer.")
    .optional(),
});

type RetryAnalysisFormValues = z.infer<typeof retryAnalysisSchema>;

interface RetryAnalysisDialogProps {
  analysisId: string;
  analysisReference: string;
  disabled?: boolean;
  compact?: boolean;
}

export function RetryAnalysisDialog({
  analysisId,
  analysisReference,
  disabled = false,
  compact = false,
}: RetryAnalysisDialogProps) {
  const retryMutation = useRetryAnalysis(analysisId);
  const [open, setOpen] = useState(false);
  const form = useForm<RetryAnalysisFormValues>({
    resolver: zodResolver(retryAnalysisSchema),
    defaultValues: { reason: "" },
  });

  const submitRetry = async (values: RetryAnalysisFormValues) => {
    try {
      await retryMutation.mutateAsync({
        reason: values.reason?.trim() || undefined,
      });
      toast.success("Analysis queued for retry", {
        description: `${analysisReference} will be processed again using the current approved model.`,
      });
      form.reset();
      setOpen(false);
    } catch (error) {
      toast.error("Retry request failed", {
        description:
          error instanceof Error
            ? error.message
            : "The analysis could not be queued. Please try again.",
      });
    }
  };

  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger asChild>
        <button
          type="button"
          disabled={disabled || retryMutation.isPending}
          className={
            compact
              ? "inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              : "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          }
          aria-label={compact ? `Retry analysis ${analysisReference}` : undefined}
        >
          <HiOutlineArrowPath className="size-4" />
          {compact ? <span className="sr-only">Retry analysis</span> : "Retry analysis"}
        </button>
      </AlertDialog.Trigger>

      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-2xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out data-[state=open]:fade-in data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <div className="flex items-start gap-4">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
              <HiOutlineExclamationTriangle className="size-6" />
            </div>
            <div>
              <AlertDialog.Title className="text-lg font-semibold text-foreground">
                Retry failed analysis?
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">
                This will create a new processing attempt for {analysisReference}. Existing predictions,
                confidence scores, and explainability results will remain unchanged and read-only.
              </AlertDialog.Description>
            </div>
          </div>

          <form
            className="mt-5"
            onSubmit={form.handleSubmit(submitRetry)}
            noValidate
          >
            <label className="block">
              <span className="text-sm font-medium text-foreground">Operational note (optional)</span>
              <textarea
                {...form.register("reason")}
                rows={3}
                placeholder="Add a short reason for retrying this failed analysis"
                className="mt-2 w-full resize-none rounded-2xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
            {form.formState.errors.reason ? (
              <p className="mt-1.5 text-sm text-destructive">
                {form.formState.errors.reason.message}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Cancel asChild>
                <button
                  type="button"
                  disabled={retryMutation.isPending}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
              </AlertDialog.Cancel>
              <button
                type="submit"
                disabled={retryMutation.isPending}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HiOutlineArrowPath
                  className={`size-4 ${retryMutation.isPending ? "animate-spin" : ""}`}
                />
                {retryMutation.isPending ? "Queueing retry..." : "Confirm retry"}
              </button>
            </div>
          </form>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
