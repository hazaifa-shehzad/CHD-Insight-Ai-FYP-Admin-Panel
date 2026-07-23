"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FiAlertCircle, FiRefreshCw, FiSave, FiUser } from "react-icons/fi";

import { useProfile } from "@/features/profile/hooks/use-profile";
import type { AdminProfile } from "@/features/profile/types/profile.types";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/profile/schemas/profile.schema";
import { fadeUp } from "@/lib/motion/motion-presets";
import { cn } from "@/lib/utils/cn";
import { formatDateTime } from "@/lib/utils/format-date";

const inputClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

const initialValues: ProfileFormValues = {
  firstName: "",
  lastName: "",
  jobTitle: "",
  phone: "",
  avatarUrl: "",
};

function toProfileFormValues(profile: AdminProfile): ProfileFormValues {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    jobTitle: profile.jobTitle,
    phone: profile.phone,
    avatarUrl: profile.avatarUrl ?? "",
  };
}

export function ProfileForm(): React.JSX.Element {
  const { profileQuery, updateProfileMutation } = useProfile();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialValues,
    mode: "onBlur",
  });

  useEffect(() => {
    if (profileQuery.data) {
      reset(toProfileFormValues(profileQuery.data));
    }
  }, [profileQuery.data, reset]);

  const firstName = watch("firstName");
  const lastName = watch("lastName");
  const avatarUrl = watch("avatarUrl");

  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarUrl]);

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "AD";

  const onSubmit = handleSubmit(async (values) => {
    const updatedProfile = await updateProfileMutation.mutateAsync({
      ...values,
      avatarUrl: values.avatarUrl || null,
    });

    reset(toProfileFormValues(updatedProfile));
  });

  if (profileQuery.isPending) {
    return <ProfileFormSkeleton />;
  }

  if (profileQuery.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6"
      >
        <div className="flex items-start gap-3">
          <FiAlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div className="flex-1">
            <h2 className="font-semibold text-foreground">Unable to load profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {profileQuery.error.message}
            </p>
            <button
              type="button"
              onClick={() => void profileQuery.refetch()}
              disabled={profileQuery.isFetching}
              className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-60"
            >
              <FiRefreshCw
                className={cn("size-4", profileQuery.isFetching && "animate-spin")}
              />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const profile = profileQuery.data;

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
        <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-center">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-secondary text-xl font-bold text-secondary-foreground">
            {avatarUrl && !avatarFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={`${firstName} ${lastName}`.trim() || "Administrator avatar"}
                className="size-full object-cover"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FiUser className="size-4 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Administrator account
              </span>
            </div>
            <h2 className="mt-2 truncate text-xl font-semibold text-card-foreground">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {profile.email} · {profile.role.replaceAll("_", " ")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Last sign-in: {formatDateTime(profile.lastLoginAt)}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="First name" error={errors.firstName?.message}>
            <input
              {...register("firstName")}
              autoComplete="given-name"
              className={inputClassName}
              aria-invalid={Boolean(errors.firstName)}
              disabled={updateProfileMutation.isPending}
            />
          </Field>

          <Field label="Last name" error={errors.lastName?.message}>
            <input
              {...register("lastName")}
              autoComplete="family-name"
              className={inputClassName}
              aria-invalid={Boolean(errors.lastName)}
              disabled={updateProfileMutation.isPending}
            />
          </Field>

          <Field label="Email address" hint="Managed by your administrator account.">
            <input
              value={profile.email}
              readOnly
              disabled
              className={cn(inputClassName, "bg-muted")}
              aria-label="Email address"
            />
          </Field>

          <Field label="Job title" error={errors.jobTitle?.message}>
            <input
              {...register("jobTitle")}
              autoComplete="organization-title"
              className={inputClassName}
              aria-invalid={Boolean(errors.jobTitle)}
              disabled={updateProfileMutation.isPending}
            />
          </Field>

          <Field label="Phone number" error={errors.phone?.message}>
            <input
              {...register("phone")}
              type="tel"
              autoComplete="tel"
              placeholder="+92 300 0000000"
              className={inputClassName}
              aria-invalid={Boolean(errors.phone)}
              disabled={updateProfileMutation.isPending}
            />
          </Field>

          <Field
            label="Avatar image URL"
            hint="Use a secure HTTPS image URL. Leave empty to show your initials."
            error={errors.avatarUrl?.message}
          >
            <input
              {...register("avatarUrl")}
              type="url"
              inputMode="url"
              placeholder="https://…"
              className={inputClassName}
              aria-invalid={Boolean(errors.avatarUrl)}
              disabled={updateProfileMutation.isPending}
            />
          </Field>
        </div>
      </section>

      {updateProfileMutation.isError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          <FiAlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <p className="text-foreground">{updateProfileMutation.error.message}</p>
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => reset(toProfileFormValues(profile))}
          disabled={!isDirty || updateProfileMutation.isPending}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Discard changes
        </button>
        <button
          type="submit"
          disabled={!isDirty || isSubmitting || updateProfileMutation.isPending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {updateProfileMutation.isPending ? (
            <FiRefreshCw className="size-4 animate-spin" />
          ) : (
            <FiSave className="size-4" />
          )}
          Save profile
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

function ProfileFormSkeleton(): React.JSX.Element {
  return (
    <div
      className="animate-pulse rounded-2xl border border-border bg-card p-6"
      aria-label="Loading profile"
      aria-busy="true"
    >
      <div className="flex items-center gap-4 border-b border-border pb-6">
        <div className="size-20 rounded-2xl bg-muted" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="h-6 w-56 max-w-full rounded bg-muted" />
          <div className="h-4 w-72 max-w-full rounded bg-muted" />
        </div>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {[0, 1, 2, 3, 4, 5].map((field) => (
          <div key={field}>
            <div className="h-4 w-24 rounded bg-muted" />
            <div className="mt-2 h-11 rounded-xl bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
