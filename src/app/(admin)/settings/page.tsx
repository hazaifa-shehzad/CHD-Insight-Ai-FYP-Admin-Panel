"use client";

import * as Switch from "@radix-ui/react-switch";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { FiAlertCircle, FiBell, FiClock, FiDatabase, FiRefreshCw, FiSave, FiSettings, FiShield } from "react-icons/fi";
import { toast } from "sonner";
import { z } from "zod";

const settingsSchema = z.object({
  organizationName: z.string().trim().min(2, "Enter the organization name."),
  supportEmail: z.string().trim().email("Enter a valid support email."),
  timezone: z.string().min(1, "Select a timezone."),
  sessionTimeoutMinutes: z.number().int().min(15).max(240),
  caseRetentionDays: z.number().int().min(30).max(3650),
  notifyNewUsers: z.boolean(),
  notifyCaseFailures: z.boolean(),
  notifyAnalysisFailures: z.boolean(),
  notifyDoctorFeedback: z.boolean(),
});

type SettingsValues = z.infer<typeof settingsSchema>;

const demoSettings: SettingsValues = {
  organizationName: "CHD Insight AI",
  supportEmail: "support@chdinsight.ai",
  timezone: "Asia/Karachi",
  sessionTimeoutMinutes: 30,
  caseRetentionDays: 365,
  notifyNewUsers: true,
  notifyCaseFailures: true,
  notifyAnalysisFailures: true,
  notifyDoctorFeedback: true,
};

async function fetchSettings(): Promise<SettingsValues> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  if (!apiBase) {
    const stored = localStorage.getItem("chd-admin-settings");
    return stored ? JSON.parse(stored) as SettingsValues : demoSettings;
  }
  const response = await axios.get<SettingsValues>(`${apiBase}/api/v1/admin/settings`, { withCredentials: true });
  return response.data;
}

function ToggleField({
  checked,
  onCheckedChange,
  title,
  description,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between gap-5 rounded-xl border border-[hsl(var(--border))] p-4">
      <div>
        <p className="text-sm font-extrabold">{title}</p>
        <p className="mt-1 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{description}</p>
      </div>
      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="relative h-6 w-11 shrink-0 rounded-full bg-[hsl(var(--muted))] transition data-[state=checked]:bg-[hsl(var(--primary))]"
        aria-label={title}
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full bg-[hsl(var(--foreground))] shadow transition-transform data-[state=checked]:translate-x-[1.35rem]" />
      </Switch.Root>
    </div>
  );
}

export default function SettingsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  const query = useQuery({ queryKey: ["admin-settings"], queryFn: fetchSettings });
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsValues>({ resolver: zodResolver(settingsSchema), defaultValues: demoSettings });

  useEffect(() => {
    if (query.data) reset(query.data);
  }, [query.data, reset]);

  const mutation = useMutation({
    mutationFn: async (values: SettingsValues) => {
      if (apiBase) {
        const response = await axios.put<SettingsValues>(`${apiBase}/api/v1/admin/settings`, values, { withCredentials: true });
        return response.data;
      }
      localStorage.setItem("chd-admin-settings", JSON.stringify(values));
      return values;
    },
    onSuccess: (saved) => {
      reset(saved);
      toast.success("Settings saved successfully.");
    },
    onError: (error) => {
      const message = axios.isAxiosError(error)
        ? ((error.response?.data as { message?: string } | undefined)?.message ?? "Unable to save settings.")
        : "Unable to save settings.";
      toast.error(message);
    },
  });

  if (query.isLoading) return <div className="space-y-6"><div className="clinical-skeleton h-24" /><div className="clinical-skeleton h-[34rem]" /></div>;

  if (query.isError || !query.data) {
    return <section className="clinical-card p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h1 className="mt-3 text-xl font-extrabold">Settings unavailable</h1><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4"><FiRefreshCw /> Retry</button></section>;
  }

  const settings = query.data;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">MVP configuration</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Basic settings</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">Manage general administration, session, retention, and notification preferences. AI model and dataset controls are not included.</p></div>
        <div className="flex gap-2"><button type="button" onClick={() => reset(settings)} disabled={!isDirty || mutation.isPending} className="clinical-button clinical-button-secondary">Reset changes</button><button type="button" onClick={handleSubmit((values) => mutation.mutate(values))} disabled={!isDirty || mutation.isPending} className="clinical-button clinical-button-primary"><FiSave />{mutation.isPending ? "Saving…" : "Save settings"}</button></div>
      </section>

      <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-6" noValidate>
        <section className="clinical-card p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiSettings /></span><div><h2 className="text-lg font-extrabold">General administration</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">Organization and support details</p></div></div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="organizationName" className="clinical-label">Organization name</label><input id="organizationName" className="clinical-input" aria-invalid={Boolean(errors.organizationName)} {...register("organizationName")} />{errors.organizationName ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.organizationName.message}</p> : null}</div>
            <div><label htmlFor="supportEmail" className="clinical-label">Support email</label><input id="supportEmail" type="email" className="clinical-input" aria-invalid={Boolean(errors.supportEmail)} {...register("supportEmail")} />{errors.supportEmail ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.supportEmail.message}</p> : null}</div>
            <div><label htmlFor="timezone" className="clinical-label">Default timezone</label><select id="timezone" className="clinical-input" {...register("timezone")}><option value="Asia/Karachi">Asia/Karachi</option><option value="UTC">UTC</option><option value="Asia/Dubai">Asia/Dubai</option><option value="Europe/London">Europe/London</option><option value="America/New_York">America/New_York</option></select></div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="clinical-card p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiShield /></span><div><h2 className="text-lg font-extrabold">Session policy</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">Basic administrator security</p></div></div>
            <div className="mt-6"><label htmlFor="sessionTimeoutMinutes" className="clinical-label">Inactive session timeout</label><select id="sessionTimeoutMinutes" className="clinical-input" {...register("sessionTimeoutMinutes", { valueAsNumber: true })}><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={60}>60 minutes</option><option value={120}>120 minutes</option><option value={240}>240 minutes</option></select>{errors.sessionTimeoutMinutes ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.sessionTimeoutMinutes.message}</p> : null}</div>
            <div className="mt-4 rounded-xl bg-[hsl(var(--muted)/0.56)] p-4 text-xs leading-5 text-[hsl(var(--muted-foreground))]"><FiClock className="mb-2 text-[hsl(var(--primary))]" />The backend should invalidate inactive administrator sessions according to this value.</div>
          </article>

          <article className="clinical-card p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiDatabase /></span><div><h2 className="text-lg font-extrabold">Case retention</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">Basic record retention preference</p></div></div>
            <div className="mt-6"><label htmlFor="caseRetentionDays" className="clinical-label">Retention period in days</label><input id="caseRetentionDays" type="number" min={30} max={3650} className="clinical-input" aria-invalid={Boolean(errors.caseRetentionDays)} {...register("caseRetentionDays", { valueAsNumber: true })} />{errors.caseRetentionDays ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.caseRetentionDays.message}</p> : null}</div>
            <p className="mt-4 text-xs leading-5 text-[hsl(var(--muted-foreground))]">Retention enforcement and deletion rules must remain controlled by the backend and applicable clinical data policies.</p>
          </article>
        </section>

        <section className="clinical-card p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiBell /></span><div><h2 className="text-lg font-extrabold">Admin notifications</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">Choose important operational alerts</p></div></div>
          <div className="mt-6 grid gap-3 lg:grid-cols-2">
            <Controller control={control} name="notifyNewUsers" render={({ field }) => <ToggleField checked={field.value} onCheckedChange={field.onChange} title="New user requests" description="Notify administrators when an account requires approval." />} />
            <Controller control={control} name="notifyCaseFailures" render={({ field }) => <ToggleField checked={field.value} onCheckedChange={field.onChange} title="Case processing failures" description="Surface failed case processing in admin notifications." />} />
            <Controller control={control} name="notifyAnalysisFailures" render={({ field }) => <ToggleField checked={field.value} onCheckedChange={field.onChange} title="Analysis failures" description="Notify administrators when an analysis cannot complete." />} />
            <Controller control={control} name="notifyDoctorFeedback" render={({ field }) => <ToggleField checked={field.value} onCheckedChange={field.onChange} title="Doctor feedback" description="Notify administrators when clinicians submit feedback." />} />
          </div>
        </section>

        <div className="flex justify-end"><button type="submit" disabled={!isDirty || mutation.isPending} className="clinical-button clinical-button-primary"><FiSave />{mutation.isPending ? "Saving…" : "Save settings"}</button></div>
      </form>
    </div>
  );
}
