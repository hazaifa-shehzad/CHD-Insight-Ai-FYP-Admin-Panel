"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { BiArrowBack, BiCheckCircle, BiEnvelope, BiLoaderAlt } from "react-icons/bi";

import { cn } from "@/lib/utils";

import { useForgotPassword } from "../hooks/use-auth";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../schemas/auth.schema";

interface ForgotPasswordFormProps {
  className?: string;
  loginHref?: string;
}

export function ForgotPasswordForm({
  className,
  loginHref = "/login",
}: ForgotPasswordFormProps) {
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const requestReset = useForgotPassword({ onSuccess: setConfirmation });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  if (confirmation) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "rounded-2xl border border-border bg-card p-6 text-center shadow-sm",
          className,
        )}
      >
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <BiCheckCircle className="size-7" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-card-foreground">
          Check your email
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{confirmation}</p>
        <Link
          href={loginHref}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BiArrowBack className="size-4" />
          Back to sign in
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit((values) => requestReset.mutate(values))}
      className={cn("space-y-5", className)}
      noValidate
    >
      <div className="space-y-2">
        <label htmlFor="reset-email" className="text-sm font-medium text-foreground">
          Admin email address
        </label>
        <div className="relative">
          <BiEnvelope
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            placeholder="admin@chdinsight.ai"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "reset-email-error" : undefined}
            disabled={requestReset.isPending}
            className="h-11 w-full rounded-xl border border-border bg-background px-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60"
            {...register("email")}
          />
        </div>
        {errors.email ? (
          <p id="reset-email-error" role="alert" className="text-sm text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={requestReset.isPending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {requestReset.isPending ? (
          <>
            <BiLoaderAlt className="size-5 animate-spin" aria-hidden="true" />
            Sending reset link…
          </>
        ) : (
          "Send reset link"
        )}
      </button>

      <Link
        href={loginHref}
        className="mx-auto flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <BiArrowBack className="size-4" />
        Back to sign in
      </Link>
    </motion.form>
  );
}

export default ForgotPasswordForm;
