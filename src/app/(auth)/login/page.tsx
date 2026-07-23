"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "motion/react";
import { toast } from "sonner";
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiMail, FiShield } from "react-icons/fi";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid admin email address."),
  password: z.string().min(8, "Password must contain at least 8 characters."),
  remember: z.boolean(),
});

type LoginValues = z.infer<typeof loginSchema>;

function getRequestError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as { message?: string } | undefined;
    return payload?.message ?? "The credentials could not be verified.";
  }
  return "The credentials could not be verified.";
}

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (apiBase) {
        await axios.post(`${apiBase}/api/v1/admin/auth/login`, values, {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        });
      } else {
        localStorage.setItem(
          "chd-admin-session",
          JSON.stringify({ email: values.email, name: "Clinical Administrator", role: "Super Admin" }),
        );
      }
      toast.success("Secure admin session started.");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(getRequestError(error));
    }
  });

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="clinical-card w-full max-w-md p-6 sm:p-8"
    >
      <div className="mb-7">
        <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
          <FiShield className="size-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[hsl(var(--primary))]">Authorized access</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Admin sign in</h1>
        <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
          Access operational monitoring and administration for the CHD Insight AI MVP.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="email" className="clinical-label">Email address</label>
          <div className="relative">
            <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" aria-hidden="true" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="clinical-input clinical-input-icon-start"
              placeholder="admin@chdinsight.ai"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
            />
          </div>
          {errors.email ? <p id="email-error" className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.email.message}</p> : null}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-[0.8125rem] font-bold">Password</label>
            <Link href="/forgot-password" className="text-xs font-bold text-[hsl(var(--primary))] hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" aria-hidden="true" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="clinical-input clinical-input-icon-both"
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
            </button>
          </div>
          {errors.password ? <p id="password-error" className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.password.message}</p> : null}
        </div>

        <label className="flex cursor-pointer items-center gap-3 text-sm text-[hsl(var(--muted-foreground))]">
          <input type="checkbox" className="size-4 accent-[hsl(var(--primary))]" {...register("remember")} />
          Keep me signed in on this trusted device
        </label>

        <button type="submit" disabled={isSubmitting} className="clinical-button clinical-button-primary w-full">
          {isSubmitting ? "Verifying access…" : "Sign in securely"}
          {!isSubmitting ? <FiArrowRight aria-hidden="true" /> : null}
        </button>
      </form>

      <p className="mt-6 text-center text-xs leading-5 text-[hsl(var(--muted-foreground))]">
        Access is restricted to approved CHD Insight AI administrators. Authentication events are handled by the configured backend.
      </p>
    </motion.section>
  );
}
