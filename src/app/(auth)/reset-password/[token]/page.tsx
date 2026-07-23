"use client";

import axios from "axios";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "motion/react";
import { toast } from "sonner";
import { FiCheckCircle, FiEye, FiEyeOff, FiLock } from "react-icons/fi";

const schema = z.object({
  password: z.string().min(10, "Use at least 10 characters."),
  confirmPassword: z.string().min(1, "Confirm your password."),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords do not match.",
});

type FormValues = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [completed, setCompleted] = useState(false);
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async ({ password }) => {
    try {
      if (apiBase) {
        await axios.post(`${apiBase}/api/v1/admin/auth/reset-password`, {
          token: params.token,
          password,
        }, { withCredentials: true });
      }
      setCompleted(true);
      toast.success("Password updated successfully.");
      window.setTimeout(() => router.replace("/login"), 1200);
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? ((error.response?.data as { message?: string } | undefined)?.message ?? "This reset link is invalid or expired.")
        : "This reset link is invalid or expired.";
      toast.error(message);
    }
  });

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="clinical-card w-full max-w-md p-6 sm:p-8">
      {completed ? (
        <div className="text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[hsl(var(--accent))] text-[hsl(var(--success))]">
            <FiCheckCircle className="size-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Password updated</h1>
          <p className="mt-3 text-sm text-[hsl(var(--muted-foreground))]">Redirecting you to secure sign in.</p>
        </div>
      ) : (
        <>
          <div className="mb-7">
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
              <FiLock className="size-6" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Create a new password</h1>
            <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">Choose a strong password for your administrator account.</p>
          </div>
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="password" className="clinical-label">New password</label>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" className="clinical-input pr-11" aria-invalid={Boolean(errors.password)} {...register("password")} />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                </button>
              </div>
              {errors.password ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.password.message}</p> : null}
            </div>
            <div>
              <label htmlFor="confirmPassword" className="clinical-label">Confirm password</label>
              <input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" className="clinical-input" aria-invalid={Boolean(errors.confirmPassword)} {...register("confirmPassword")} />
              {errors.confirmPassword ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.confirmPassword.message}</p> : null}
            </div>
            <button type="submit" disabled={isSubmitting || !params.token} className="clinical-button clinical-button-primary w-full">
              {isSubmitting ? "Updating…" : "Update password"}
            </button>
            <Link href="/login" className="clinical-button clinical-button-ghost w-full">Cancel and return to sign in</Link>
          </form>
        </>
      )}
    </motion.section>
  );
}
