"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import { FiActivity, FiHeart, FiMoon, FiSun } from "react-icons/fi";

import { useHasMounted } from "@/hooks/use-has-mounted";

function AuthThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const hasMounted = useHasMounted();
  const isDark = hasMounted && resolvedTheme === "dark";
  const label = hasMounted
    ? `Switch to ${isDark ? "light" : "dark"} theme`
    : "Toggle color theme";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="clinical-button clinical-button-secondary size-11 p-0"
      aria-label={label}
      title={label}
    >
      {hasMounted && isDark ? (
        <FiSun aria-hidden="true" />
      ) : (
        <FiMoon aria-hidden="true" />
      )}
    </button>
  );
}

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="clinical-grid relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -left-40 -top-40 size-[30rem] rounded-full bg-[hsl(var(--primary)/0.12)] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-32 size-[34rem] rounded-full bg-[hsl(var(--chart-3)/0.1)] blur-3xl" />

      <header className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <Link href="/login" className="flex items-center gap-3" aria-label="CHD Insight AI Admin login">
          <span className="relative flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-lg shadow-[hsl(var(--primary)/0.2)]">
            <FiHeart className="size-5" aria-hidden="true" />
            <FiActivity className="absolute size-7 opacity-70" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-extrabold tracking-tight">CHD Insight AI</span>
            <span className="block text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]">
              Clinical Administration
            </span>
          </span>
        </Link>
        <AuthThemeToggle />
      </header>

      <main className="relative z-10 flex min-h-[calc(100vh-5.25rem)] items-center justify-center px-5 pb-12 sm:px-8">
        {children}
      </main>
    </div>
  );
}
