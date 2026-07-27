"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { FiAlertCircle, FiLock, FiMail, FiPhone, FiRefreshCw, FiSave, FiShield, FiUser } from "react-icons/fi";
import { toast } from "sonner";
import { z } from "zod";
import { apiClient } from "@/lib/api/api-client";
import type { AdminUser as SharedAdminUser } from "@/domain/admin-contracts";

type AdminProfile = {
  name: string;
  email: string;
  role: string;
  jobTitle: string;
  phone: string;
  timezone: string;
  organization: string;
};

const profileSchema = z.object({
  name: z.string().trim().min(3, "Enter your full name."),
  email: z.string().trim().email("Enter a valid email address."),
  jobTitle: z.string().trim().min(2, "Enter your job title."),
  phone: z.string().trim().max(30, "Phone number is too long."),
  timezone: z.string().min(1, "Select a timezone."),
});

type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z.object({
  currentPassword: z.string().min(8, "Enter your current password."),
  newPassword: z.string().min(10, "Use at least 10 characters."),
  confirmPassword: z.string().min(1, "Confirm the new password."),
}).refine((values) => values.newPassword === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

type PasswordValues = z.infer<typeof passwordSchema>;

const demoProfile: AdminProfile = {
  name: "Clinical Administrator",
  email: "admin@chdinsight.ai",
  role: "Super Admin",
  jobTitle: "Platform Administrator",
  phone: "+92 300 0000000",
  timezone: "Asia/Karachi",
  organization: "CHD Insight AI",
};

async function fetchProfile(): Promise<AdminProfile> {
  const response = await apiClient.get<SharedAdminUser[]>("/admin/users");
  const account = response.data.find((user) => user.id === "USR-002" && user.role === "ADMIN");
  if (!account) throw new Error("Authenticated administrator account is unavailable.");
  return { name: account.fullName, email: account.email, role: "ADMIN", jobTitle: "Platform Administrator", phone: "", timezone: "Asia/Karachi", organization: account.organization };
}

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  const query = useQuery({ queryKey: ["admin-profile"], queryFn: fetchProfile });
  const profileForm = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: { name: "", email: "", jobTitle: "", phone: "", timezone: "Asia/Karachi" } });
  const passwordForm = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" } });

  useEffect(() => {
    if (query.data) profileForm.reset({ name: query.data.name, email: query.data.email, jobTitle: query.data.jobTitle, phone: query.data.phone, timezone: query.data.timezone });
  }, [profileForm, query.data]);

  const profileMutation = useMutation({
    mutationFn: async (values: ProfileValues): Promise<AdminProfile> => {
      if (!query.data) throw new Error("Profile unavailable.");
      if (apiBase) {
        const response = await axios.put<AdminProfile>(`${apiBase}/api/v1/admin/profile`, values, { withCredentials: true });
        return response.data;
      }
      const updated = { ...query.data, ...values };
      localStorage.setItem("chd-admin-profile", JSON.stringify(updated));
      const session = { name: updated.name, email: updated.email, role: updated.role };
      localStorage.setItem("chd-admin-session", JSON.stringify(session));
      return updated;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["admin-profile"], updated);
      queryClient.setQueryData(["admin-session"], { name: updated.name, email: updated.email, role: updated.role });
      profileForm.reset({ name: updated.name, email: updated.email, jobTitle: updated.jobTitle, phone: updated.phone, timezone: updated.timezone });
      toast.success("Profile updated successfully.");
    },
    onError: () => toast.error("Unable to update your profile."),
  });

  const passwordMutation = useMutation({
    mutationFn: async (values: PasswordValues) => {
      if (apiBase) {
        await axios.put(`${apiBase}/api/v1/admin/profile/password`, values, { withCredentials: true });
      }
    },
    onSuccess: () => {
      passwordForm.reset();
      toast.success("Password changed successfully.");
    },
    onError: (error) => {
      const message = axios.isAxiosError(error)
        ? ((error.response?.data as { message?: string } | undefined)?.message ?? "Unable to change your password.")
        : "Unable to change your password.";
      toast.error(message);
    },
  });

  if (query.isLoading) return <div className="space-y-6"><div className="clinical-skeleton h-32" /><div className="clinical-skeleton h-[30rem]" /></div>;
  if (query.isError || !query.data) return <section className="clinical-card p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h1 className="mt-3 text-xl font-extrabold">Profile unavailable</h1><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4"><FiRefreshCw /> Retry</button></section>;

  const profile = query.data;
  const initials = profile.name.split(" ").slice(0, 2).map((part) => part[0]).join("");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">Account management</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Admin profile</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">Manage your administrator identity and account security.</p></section>

      <section className="clinical-card overflow-hidden"><div className="bg-[linear-gradient(120deg,hsl(var(--primary)/0.15),hsl(var(--chart-3)/0.08),transparent)] p-5 sm:p-7"><div className="flex flex-col gap-5 sm:flex-row sm:items-center"><div className="flex size-20 items-center justify-center rounded-3xl bg-[hsl(var(--primary))] text-2xl font-extrabold text-[hsl(var(--primary-foreground))] shadow-lg shadow-[hsl(var(--primary)/0.2)]">{initials}</div><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-2xl font-extrabold">{profile.name}</h2><span className="clinical-badge bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]"><FiShield />{profile.role}</span></div><p className="mt-1 text-sm font-bold text-[hsl(var(--muted-foreground))]">{profile.jobTitle} • {profile.organization}</p><div className="mt-3 flex flex-wrap gap-4 text-xs text-[hsl(var(--muted-foreground))]"><span className="inline-flex items-center gap-1.5"><FiMail />{profile.email}</span><span className="inline-flex items-center gap-1.5"><FiPhone />{profile.phone}</span></div></div></div></div></section>

      <Tabs.Root defaultValue="profile" className="clinical-card overflow-hidden">
        <Tabs.List className="flex border-b border-[hsl(var(--border))] p-2" aria-label="Profile sections"><Tabs.Trigger value="profile" className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-[hsl(var(--muted-foreground))] outline-none transition data-[state=active]:bg-[hsl(var(--secondary))] data-[state=active]:text-[hsl(var(--secondary-foreground))]"><span className="inline-flex items-center gap-2"><FiUser />Profile details</span></Tabs.Trigger><Tabs.Trigger value="security" className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-[hsl(var(--muted-foreground))] outline-none transition data-[state=active]:bg-[hsl(var(--secondary))] data-[state=active]:text-[hsl(var(--secondary-foreground))]"><span className="inline-flex items-center gap-2"><FiLock />Security</span></Tabs.Trigger></Tabs.List>

        <Tabs.Content value="profile" className="p-5 outline-none sm:p-7"><form onSubmit={profileForm.handleSubmit((values) => profileMutation.mutate(values))} className="space-y-6" noValidate><div><h2 className="text-lg font-extrabold">Profile information</h2><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Your role and organization are controlled by user management.</p></div><div className="grid gap-5 sm:grid-cols-2"><div><label htmlFor="profile-name" className="clinical-label">Full name</label><input id="profile-name" className="clinical-input" aria-invalid={Boolean(profileForm.formState.errors.name)} {...profileForm.register("name")} />{profileForm.formState.errors.name ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{profileForm.formState.errors.name.message}</p> : null}</div><div><label htmlFor="profile-email" className="clinical-label">Email address</label><input id="profile-email" type="email" className="clinical-input" aria-invalid={Boolean(profileForm.formState.errors.email)} {...profileForm.register("email")} />{profileForm.formState.errors.email ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{profileForm.formState.errors.email.message}</p> : null}</div><div><label htmlFor="job-title" className="clinical-label">Job title</label><input id="job-title" className="clinical-input" aria-invalid={Boolean(profileForm.formState.errors.jobTitle)} {...profileForm.register("jobTitle")} />{profileForm.formState.errors.jobTitle ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{profileForm.formState.errors.jobTitle.message}</p> : null}</div><div><label htmlFor="phone" className="clinical-label">Phone</label><input id="phone" type="tel" className="clinical-input" {...profileForm.register("phone")} /></div><div><label htmlFor="profile-timezone" className="clinical-label">Timezone</label><select id="profile-timezone" className="clinical-input" {...profileForm.register("timezone")}><option value="Asia/Karachi">Asia/Karachi</option><option value="UTC">UTC</option><option value="Asia/Dubai">Asia/Dubai</option><option value="Europe/London">Europe/London</option><option value="America/New_York">America/New_York</option></select></div><div><label className="clinical-label">Role</label><input value={profile.role} readOnly className="clinical-input cursor-not-allowed bg-[hsl(var(--muted)/0.64)]" aria-label="Admin role" /></div></div><div className="flex justify-end"><button type="submit" disabled={!profileForm.formState.isDirty || profileMutation.isPending} className="clinical-button clinical-button-primary"><FiSave />{profileMutation.isPending ? "Saving…" : "Save profile"}</button></div></form></Tabs.Content>

        <Tabs.Content value="security" className="p-5 outline-none sm:p-7"><form onSubmit={passwordForm.handleSubmit((values) => passwordMutation.mutate(values))} className="max-w-2xl space-y-5" noValidate><div><h2 className="text-lg font-extrabold">Change password</h2><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Use a strong password that is unique to this administrator account.</p></div><div><label htmlFor="currentPassword" className="clinical-label">Current password</label><input id="currentPassword" type="password" autoComplete="current-password" className="clinical-input" aria-invalid={Boolean(passwordForm.formState.errors.currentPassword)} {...passwordForm.register("currentPassword")} />{passwordForm.formState.errors.currentPassword ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{passwordForm.formState.errors.currentPassword.message}</p> : null}</div><div className="grid gap-5 sm:grid-cols-2"><div><label htmlFor="newPassword" className="clinical-label">New password</label><input id="newPassword" type="password" autoComplete="new-password" className="clinical-input" aria-invalid={Boolean(passwordForm.formState.errors.newPassword)} {...passwordForm.register("newPassword")} />{passwordForm.formState.errors.newPassword ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{passwordForm.formState.errors.newPassword.message}</p> : null}</div><div><label htmlFor="confirmPassword" className="clinical-label">Confirm password</label><input id="confirmPassword" type="password" autoComplete="new-password" className="clinical-input" aria-invalid={Boolean(passwordForm.formState.errors.confirmPassword)} {...passwordForm.register("confirmPassword")} />{passwordForm.formState.errors.confirmPassword ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{passwordForm.formState.errors.confirmPassword.message}</p> : null}</div></div><div className="rounded-xl bg-[hsl(var(--muted)/0.56)] p-4 text-xs leading-5 text-[hsl(var(--muted-foreground))]">The production backend should invalidate other active sessions after a successful password change.</div><div className="flex justify-end"><button type="submit" disabled={passwordMutation.isPending} className="clinical-button clinical-button-primary"><FiLock />{passwordMutation.isPending ? "Changing…" : "Change password"}</button></div></form></Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
