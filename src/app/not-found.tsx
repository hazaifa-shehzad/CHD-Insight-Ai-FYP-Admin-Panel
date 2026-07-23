import Link from "next/link";
import { FiArrowLeft, FiSearch } from "react-icons/fi";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="clinical-card w-full max-w-xl p-8 text-center">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
          <FiSearch className="size-7" aria-hidden="true" />
        </div>
        <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
          The requested admin route does not exist or is no longer available.
        </p>
        <Link href="/dashboard" className="clinical-button clinical-button-primary mt-6">
          <FiArrowLeft aria-hidden="true" /> Return to dashboard
        </Link>
      </section>
    </main>
  );
}
