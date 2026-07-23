"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import {
  BiCheckCircle,
  BiHide,
  BiLoaderAlt,
  BiLockAlt,
  BiShow,
} from "react-icons/bi";

import { cn } from "@/lib/utils";

import { useResetPassword } from "../hooks/use-auth";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas/auth.schema";

interface ResetPasswordFormProps {
  token?: string;
  className?: string;
  loginHref?: string;
}

function PasswordField({
  id,
  label,
  error,
  disabled,
  registration,
}: {
  id: string;
  label: string;
  error?: string;
  disabled: boolean;
  registration: UseFormRegisterReturn;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <BiLockAlt className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          disabled={disabled}
          className="h-11 w-full rounded-xl border border-border bg-background px-10 pr-11 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60"
          {...registration}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {visible ? <BiHide className="size-5" /> : <BiShow className="size-5" />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ResetPasswordForm({
  token = "",
  className,
  loginHref = "/login",
}: ResetPasswordFormProps) {
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const resetPassword = useResetPassword({ onSuccess: setConfirmation });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      password: "",
      confirmPassword: "",
    },
  });

  if (!token) {
    return (
      <div className={cn("rounded-2xl border border-destructive/30 bg-destructive/5 p-5", className)}>
        <h2 className="font-semibold text-foreground">Invalid reset link</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This password reset link is missing its security token or has expired.
        </p>
        <Link
          href="/forgot-password"
          className="mt-4 inline-flex text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Request a new reset link
        </Link>
      </div>
    );
  }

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
          <BiCheckCircle className="size-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-card-foreground">
          Password reset complete
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{confirmation}</p>
        <Link
          href={loginHref}
          className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Continue to sign in
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit((values) => resetPassword.mutate(values))}
      className={cn("space-y-5", className)}
      noValidate
    >
      <input type="hidden" {...register("token")} />
      <PasswordField
        id="new-password"
        label="New password"
        error={errors.password?.message}
        disabled={resetPassword.isPending}
        registration={register("password")}
      />
      <PasswordField
        id="confirm-password"
        label="Confirm password"
        error={errors.confirmPassword?.message}
        disabled={resetPassword.isPending}
        registration={register("confirmPassword")}
      />

      <p className="rounded-xl bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">
        Use at least 8 characters with uppercase, lowercase, and a number.
      </p>

      <button
        type="submit"
        disabled={resetPassword.isPending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {resetPassword.isPending ? (
          <>
            <BiLoaderAlt className="size-5 animate-spin" />
            Updating password…
          </>
        ) : (
          "Update password"
        )}
      </button>
    </motion.form>
  );
}

export default ResetPasswordForm;
