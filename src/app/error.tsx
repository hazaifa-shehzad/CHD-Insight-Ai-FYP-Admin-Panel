"use client";

import { motion } from "motion/react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="clinical-card w-full max-w-xl p-8 text-center"
      >
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[hsl(var(--destructive)/0.12)] text-[hsl(var(--destructive))]">
          <FiAlertTriangle className="size-7" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">Something needs attention</h1>
        <p className="mt-3 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
          {error.message || "The admin panel could not complete this request."}
        </p>
        {error.digest ? (
          <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">Reference: {error.digest}</p>
        ) : null}
        <button type="button" onClick={reset} className="clinical-button clinical-button-primary mt-6">
          <FiRefreshCw aria-hidden="true" /> Retry
        </button>
      </motion.section>
    </main>
  );
}
