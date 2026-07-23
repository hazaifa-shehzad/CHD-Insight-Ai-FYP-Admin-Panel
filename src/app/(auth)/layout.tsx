"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import { FiMoon, FiSun } from "react-icons/fi";

import { BrandLogo } from "@/components/shared/brand-logo";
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
        <Link href="/login" className="block" aria-label="CHD Insight AI Admin login">
          <BrandLogo
            src="/logo-brand-dark-v2.png"
            className="w-[min(14rem,68vw)] drop-shadow-sm"
            eager
          />
        </Link>
        <AuthThemeToggle />
      </header>

      <main className="relative z-10 flex min-h-[calc(100vh-5.25rem)] items-center justify-center px-5 pb-12 sm:px-8">
        {children}
      </main>
    </div>
  );
}
