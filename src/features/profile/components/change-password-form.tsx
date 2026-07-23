"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiRefreshCw,
} from "react-icons/fi";

import { useChangePassword } from "@/features/profile/hooks/use-profile";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/features/profile/schemas/profile.schema";
import { fadeUp } from "@/lib/motion/motion-presets";

const inputClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 pr-11 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

export function ChangePasswordForm(): React.JSX.Element {
  const { changePasswordMutation } = useChangePassword();
  const [visibleFields, setVisibleFields] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onBlur",
  });

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    await changePasswordMutation.mutateAsync({ currentPassword, newPassword });
    reset();
    setVisibleFields({ current: false, next: false, confirm: false });
  });

  return (
    <motion.form
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      onSubmit={onSubmit}
      className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-clinical sm:p-6"
      noValidate
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
          <FiLock className="size-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Change password
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Use at least 12 characters with uppercase, lowercase, number, and special
            characters.
          </p>
        </div>
      </div>

      <div className="grid gap-5">
        <PasswordField
          label="Current password"
          visible={visibleFields.current}
          onToggle={() =>
            setVisibleFields((current) => ({ ...current, current: !current.current }))
          }
          error={errors.currentPassword?.message}
        >
          <input
            {...register("currentPassword")}
            type={visibleFields.current ? "text" : "password"}
            autoComplete="current-password"
            className={inputClassName}
            aria-invalid={Boolean(errors.currentPassword)}
            disabled={changePasswordMutation.isPending}
          />
        </PasswordField>

        <PasswordField
          label="New password"
          visible={visibleFields.next}
          onToggle={() =>
            setVisibleFields((current) => ({ ...current, next: !current.next }))
          }
          error={errors.newPassword?.message}
        >
          <input
            {...register("newPassword")}
            type={visibleFields.next ? "text" : "password"}
            autoComplete="new-password"
            className={inputClassName}
            aria-invalid={Boolean(errors.newPassword)}
            disabled={changePasswordMutation.isPending}
          />
        </PasswordField>

        <PasswordField
          label="Confirm new password"
          visible={visibleFields.confirm}
          onToggle={() =>
            setVisibleFields((current) => ({ ...current, confirm: !current.confirm }))
          }
          error={errors.confirmPassword?.message}
        >
          <input
            {...register("confirmPassword")}
            type={visibleFields.confirm ? "text" : "password"}
            autoComplete="new-password"
            className={inputClassName}
            aria-invalid={Boolean(errors.confirmPassword)}
            disabled={changePasswordMutation.isPending}
          />
        </PasswordField>
      </div>

      {changePasswordMutation.isError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          <FiAlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <p className="text-foreground">{changePasswordMutation.error.message}</p>
        </div>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || changePasswordMutation.isPending}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {changePasswordMutation.isPending ? (
            <FiRefreshCw className="size-4 animate-spin" />
          ) : (
            <FiLock className="size-4" />
          )}
          Update password
        </button>
      </div>
    </motion.form>
  );
}

interface PasswordFieldProps {
  label: string;
  visible: boolean;
  onToggle: () => void;
  error?: string;
  children: React.ReactNode;
}

function PasswordField({
  label,
  visible,
  onToggle,
  error,
  children,
}: PasswordFieldProps): React.JSX.Element {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="relative block">
        {children}
        <button
          type="button"
          onClick={onToggle}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {visible ? <FiEyeOff className="size-4" /> : <FiEye className="size-4" />}
        </button>
      </span>
      {error ? (
        <span className="block text-xs font-medium text-destructive">{error}</span>
      ) : null}
    </label>
  );
}
