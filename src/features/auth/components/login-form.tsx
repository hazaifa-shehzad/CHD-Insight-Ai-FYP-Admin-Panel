"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  BiEnvelope,
  BiHide,
  BiLoaderAlt,
  BiLockAlt,
  BiShow,
} from "react-icons/bi";

import { cn } from "@/lib/utils";

import { useLogin } from "../hooks/use-auth";
import { loginSchema, type LoginFormValues } from "../schemas/auth.schema";

interface LoginFormProps {
  className?: string;
  redirectTo?: string;
  forgotPasswordHref?: string;
}

const fieldClassName =
  "h-11 w-full rounded-xl border border-border bg-background px-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60";

export function LoginForm({
  className,
  redirectTo = "/dashboard",
  forgotPasswordHref = "/forgot-password",
}: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin({
    onSuccess: () => {
      router.replace(redirectTo);
      router.refresh();
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      onSubmit={handleSubmit((values) => login.mutate(values))}
      className={cn("space-y-5", className)}
      noValidate
    >
      <div className="space-y-2">
        <label htmlFor="admin-email" className="text-sm font-medium text-foreground">
          Email address
        </label>
        <div className="relative">
          <BiEnvelope
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="admin@chdinsight.ai"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "admin-email-error" : undefined}
            className={fieldClassName}
            disabled={login.isPending}
            {...register("email")}
          />
        </div>
        {errors.email ? (
          <p id="admin-email-error" role="alert" className="text-sm text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="admin-password"
            className="text-sm font-medium text-foreground"
          >
            Password
          </label>
          <Link
            href={forgotPasswordHref}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <BiLockAlt
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "admin-password-error" : undefined}
            className={cn(fieldClassName, "pr-11")}
            disabled={login.isPending}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <BiHide className="size-5" /> : <BiShow className="size-5" />}
          </button>
        </div>
        {errors.password ? (
          <p id="admin-password-error" role="alert" className="text-sm text-destructive">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          className="size-4 rounded border-border bg-background text-primary focus:ring-ring"
          disabled={login.isPending}
          {...register("rememberMe")}
        />
        Keep me signed in on this device
      </label>

      <button
        type="submit"
        disabled={login.isPending}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {login.isPending ? (
          <>
            <BiLoaderAlt aria-hidden="true" className="size-5 animate-spin" />
            Signing in…
          </>
        ) : (
          "Sign in securely"
        )}
      </button>
    </motion.form>
  );
}

export default LoginForm;
