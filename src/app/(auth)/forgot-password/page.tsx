"use client";

import axios from "axios";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "motion/react";
import { toast } from "sonner";
import { FiArrowLeft, FiCheckCircle, FiMail } from "react-icons/fi";

const schema = z.object({ email: z.string().trim().email("Enter a valid email address.") });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      if (apiBase) {
        await axios.post(`${apiBase}/api/v1/admin/auth/forgot-password`, { email }, { withCredentials: true });
      }
      setSubmittedEmail(email);
      toast.success("Password reset instructions requested.");
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? ((error.response?.data as { message?: string } | undefined)?.message ?? "Unable to request a reset link.")
        : "Unable to request a reset link.";
      toast.error(message);
    }
  });

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="clinical-card w-full max-w-md p-6 sm:p-8">
      {submittedEmail ? (
        <div className="text-center">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[hsl(var(--accent))] text-[hsl(var(--success))]">
            <FiCheckCircle className="size-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Check your inbox</h1>
          <p className="mt-3 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
            If an administrator account exists for <strong className="text-[hsl(var(--foreground))]">{submittedEmail}</strong>, reset instructions will be sent by the authentication service.
          </p>
          <button type="button" onClick={() => setSubmittedEmail(null)} className="clinical-button clinical-button-secondary mt-6 w-full">
            Use another email
          </button>
          <Link href="/login" className="clinical-button clinical-button-ghost mt-2 w-full">
            <FiArrowLeft aria-hidden="true" /> Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-7">
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
              <FiMail className="size-6" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Reset your password</h1>
            <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">Enter your approved admin email to request a secure reset link.</p>
          </div>
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="clinical-label">Email address</label>
              <input id="email" type="email" autoComplete="email" className="clinical-input" placeholder="admin@chdinsight.ai" aria-invalid={Boolean(errors.email)} {...register("email")} />
              {errors.email ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.email.message}</p> : null}
            </div>
            <button type="submit" disabled={isSubmitting} className="clinical-button clinical-button-primary w-full">
              {isSubmitting ? "Requesting…" : "Send reset instructions"}
            </button>
            <Link href="/login" className="clinical-button clinical-button-ghost w-full">
              <FiArrowLeft aria-hidden="true" /> Back to sign in
            </Link>
          </form>
        </>
      )}
    </motion.section>
  );
}
