"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { FiAlertCircle, FiRefreshCw, FiSave } from "react-icons/fi";

import { useSettings } from "@/features/settings/hooks/use-settings";
import { settingsSchema } from "@/features/settings/schemas/settings.schema";
import type {
  SystemSettings,
  UpdateSystemSettingsInput,
} from "@/features/settings/types/settings.types";
import { fadeUp } from "@/lib/motion/motion-presets";
import { cn } from "@/lib/utils/cn";

const TIMEZONE_OPTIONS = [
  "Asia/Karachi",
  "UTC",
  "Europe/London",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Dubai",
] as const;

const defaultValues: UpdateSystemSettingsInput = {
  organizationName: "",
  supportEmail: "",
  defaultTimezone: "Asia/Karachi",
  dateFormat: "DD/MM/YYYY",
  sessionTimeoutMinutes: 30,
  notifyOnCriticalAnalysis: true,
  notifyOnNewFeedback: true,
};

const inputClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

function toSettingsFormValues(settings: SystemSettings): UpdateSystemSettingsInput {
  return {
    organizationName: settings.organizationName,
    supportEmail: settings.supportEmail,
    defaultTimezone: settings.defaultTimezone,
    dateFormat: settings.dateFormat,
    sessionTimeoutMinutes: settings.sessionTimeoutMinutes,
    notifyOnCriticalAnalysis: settings.notifyOnCriticalAnalysis,
    notifyOnNewFeedback: settings.notifyOnNewFeedback,
  };
}

export function SystemSettingsForm(): React.JSX.Element {
  const { settingsQuery, updateSettingsMutation } = useSettings();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UpdateSystemSettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues,
    mode: "onBlur",
  });

  useEffect(() => {
    if (settingsQuery.data) {
      reset(toSettingsFormValues(settingsQuery.data));
    }
  }, [reset, settingsQuery.data]);

  const onSubmit = handleSubmit(async (values) => {
    const updatedSettings = await updateSettingsMutation.mutateAsync(values);
    reset(toSettingsFormValues(updatedSettings));
  });

  if (settingsQuery.isPending) {
    return <SettingsFormSkeleton />;
  }

  if (settingsQuery.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6"
      >
        <div className="flex items-start gap-3">
          <FiAlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-foreground">Unable to load settings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {settingsQuery.error.message}
            </p>
            <button
              type="button"
              onClick={() => void settingsQuery.refetch()}
              disabled={settingsQuery.isFetching}
              className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiRefreshCw
                className={cn("size-4", settingsQuery.isFetching && "animate-spin")}
              />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const timezoneOptions = Array.from(
    new Set([settingsQuery.data.defaultTimezone, ...TIMEZONE_OPTIONS]),
  );

  return (
    <motion.form
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      onSubmit={onSubmit}
      className="space-y-6"
      noValidate
    >
      <section className="rounded-2xl border border-border bg-card p-5 shadow-clinical sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-card-foreground">
            General configuration
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Control the basic identity and regional defaults used by the admin panel.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Organization name" error={errors.organizationName?.message}>
            <input
              {...register("organizationName")}
              autoComplete="organization"
              className={inputClassName}
              aria-invalid={Boolean(errors.organizationName)}
              disabled={updateSettingsMutation.isPending}
            />
          </Field>

          <Field label="Support email" error={errors.supportEmail?.message}>
            <input
              {...register("supportEmail")}
              type="email"
              autoComplete="email"
              className={inputClassName}
              aria-invalid={Boolean(errors.supportEmail)}
              disabled={updateSettingsMutation.isPending}
            />
          </Field>

          <Field label="Default timezone" error={errors.defaultTimezone?.message}>
            <select
              {...register("defaultTimezone")}
              className={inputClassName}
              aria-invalid={Boolean(errors.defaultTimezone)}
              disabled={updateSettingsMutation.isPending}
            >
              {timezoneOptions.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Date format" error={errors.dateFormat?.message}>
            <select
              {...register("dateFormat")}
              className={inputClassName}
              aria-invalid={Boolean(errors.dateFormat)}
              disabled={updateSettingsMutation.isPending}
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </Field>

          <Field
            label="Session timeout"
            hint="Automatically sign an inactive administrator out after this many minutes."
            error={errors.sessionTimeoutMinutes?.message}
          >
            <div className="relative">
              <input
                {...register("sessionTimeoutMinutes", { valueAsNumber: true })}
                type="number"
                min={5}
                max={480}
                step={5}
                className={cn(inputClassName, "pr-20")}
                aria-invalid={Boolean(errors.sessionTimeoutMinutes)}
                disabled={updateSettingsMutation.isPending}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground">
                minutes
              </span>
            </div>
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-clinical sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-card-foreground">
            Admin notifications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose which operational events should create admin notifications.
          </p>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border">
          <CheckboxSetting
            title="Critical analysis events"
            description="Notify administrators when an analysis requires urgent operational attention."
            registration={register("notifyOnCriticalAnalysis")}
            disabled={updateSettingsMutation.isPending}
          />
          <CheckboxSetting
            title="New doctor feedback"
            description="Notify administrators when a doctor submits product or analysis feedback."
            registration={register("notifyOnNewFeedback")}
            disabled={updateSettingsMutation.isPending}
          />
        </div>
      </section>

      {updateSettingsMutation.isError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          <FiAlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <p className="text-foreground">{updateSettingsMutation.error.message}</p>
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => reset(toSettingsFormValues(settingsQuery.data))}
          disabled={!isDirty || updateSettingsMutation.isPending}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Discard changes
        </button>
        <button
          type="submit"
          disabled={!isDirty || isSubmitting || updateSettingsMutation.isPending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {updateSettingsMutation.isPending ? (
            <FiRefreshCw className="size-4 animate-spin" />
          ) : (
            <FiSave className="size-4" />
          )}
          Save settings
        </button>
      </div>
    </motion.form>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, hint, error, children }: FieldProps): React.JSX.Element {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
      {error ? (
        <span className="block text-xs font-medium text-destructive">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </label>
  );
}

interface CheckboxSettingProps {
  title: string;
  description: string;
  registration: UseFormRegisterReturn;
  disabled: boolean;
}

function CheckboxSetting({
  title,
  description,
  registration,
  disabled,
}: CheckboxSettingProps): React.JSX.Element {
  return (
    <label className="flex cursor-pointer items-start gap-3 p-4 sm:p-5">
      <input
        {...registration}
        type="checkbox"
        disabled={disabled}
        className="mt-0.5 size-4 rounded border-input text-primary accent-primary focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
      />
      <span>
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="mt-1 block text-sm leading-6 text-muted-foreground">
          {description}
        </span>
      </span>
    </label>
  );
}

function SettingsFormSkeleton(): React.JSX.Element {
  return (
    <div className="space-y-6" aria-label="Loading settings" aria-busy="true">
      {[0, 1].map((section) => (
        <div
          key={section}
          className="animate-pulse rounded-2xl border border-border bg-card p-6"
        >
          <div className="h-5 w-44 rounded bg-muted" />
          <div className="mt-2 h-4 w-72 max-w-full rounded bg-muted" />
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((field) => (
              <div key={field}>
                <div className="h-4 w-28 rounded bg-muted" />
                <div className="mt-2 h-11 rounded-xl bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
