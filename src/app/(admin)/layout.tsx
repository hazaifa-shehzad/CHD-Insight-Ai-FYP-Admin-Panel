"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import clsx, { type ClassValue } from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  FiActivity,
  FiBell,
  FiChevronRight,
  FiCpu,
  FiFileText,
  FiHeart,
  FiHome,
  FiLogOut,
  FiMenu,
  FiMessageSquare,
  FiMoon,
  FiSearch,
  FiSettings,
  FiSun,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

import { useHasMounted } from "@/hooks/use-has-mounted";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: FiHome },
  { href: "/users", label: "Users & Roles", icon: FiUsers },
  { href: "/cases", label: "Case Monitoring", icon: FiFileText },
  { href: "/analyses", label: "Analysis Monitoring", icon: FiActivity },
  { href: "/ai-model", label: "AI Model", icon: FiCpu },
  { href: "/feedback", label: "Doctor Feedback", icon: FiMessageSquare },
  { href: "/settings", label: "Settings", icon: FiSettings },
  { href: "/profile", label: "Admin Profile", icon: FiUser },
] as const;

type AdminSession = {
  name: string;
  email: string;
  role: string;
};

type NotificationItem = {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
};

const initialNotifications: NotificationItem[] = [
  {
    id: "n-1",
    title: "Analysis review completed",
    description: "A doctor added feedback to analysis AN-2407-018.",
    time: "8 min ago",
    read: false,
  },
  {
    id: "n-2",
    title: "New clinician account",
    description: "A pending doctor account requires role confirmation.",
    time: "42 min ago",
    read: false,
  },
  {
    id: "n-3",
    title: "Case processing recovered",
    description: "The queued case returned to normal processing.",
    time: "2 hr ago",
    read: true,
  },
];

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex min-w-0 items-center gap-3" aria-label="CHD Insight AI dashboard">
      <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-lg shadow-[hsl(var(--primary)/0.22)]">
        <FiHeart className="size-5" aria-hidden="true" />
        <FiActivity className="absolute size-7 opacity-70" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-extrabold tracking-tight text-[hsl(var(--sidebar-foreground))]">CHD Insight AI</span>
        <span className="block truncate text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[hsl(var(--sidebar-foreground)/0.58)]">MVP Administration</span>
      </span>
    </Link>
  );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1" aria-label="Admin navigation">
      {navigation.map((item) => {
        const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition",
              active
                ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-lg shadow-[hsl(var(--primary)/0.2)]"
                : "text-[hsl(var(--sidebar-foreground)/0.7)] hover:bg-[hsl(var(--sidebar-muted))] hover:text-[hsl(var(--sidebar-foreground))]",
            )}
          >
            <Icon className="size-[1.1rem] shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
            <FiChevronRight className={cn("ml-auto size-4 transition", active ? "opacity-80" : "opacity-0 group-hover:opacity-60")} aria-hidden="true" />
          </Link>
        );
      })}
    </nav>
  );
}

function ThemeToggle() {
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
      className="clinical-button clinical-button-secondary size-10 p-0"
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

function NotificationsMenu() {
  const [items, setItems] = useState(initialNotifications);
  const unreadCount = items.filter((item) => !item.read).length;

  const markAllRead = () => {
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    toast.success("All notifications marked as read.");
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" className="clinical-button clinical-button-secondary relative size-10 p-0" aria-label={`${unreadCount} unread notifications`}>
          <FiBell aria-hidden="true" />
          {unreadCount > 0 ? (
            <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-[hsl(var(--destructive))] px-1 text-[0.64rem] font-extrabold text-[hsl(var(--destructive-foreground))]">
              {unreadCount}
            </span>
          ) : null}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          className="clinical-card z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden p-0 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-3.5">
            <div>
              <DropdownMenu.Label className="text-sm font-extrabold">Notifications</DropdownMenu.Label>
              <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">Operational updates requiring attention</p>
            </div>
            <button type="button" onClick={markAllRead} disabled={unreadCount === 0} className="text-xs font-extrabold text-[hsl(var(--primary))] disabled:opacity-40">
              Mark all read
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto p-2">
            {items.length === 0 ? (
              <p className="p-6 text-center text-sm text-[hsl(var(--muted-foreground))]">No notifications available.</p>
            ) : (
              items.map((item) => (
                <DropdownMenu.Item
                  key={item.id}
                  onSelect={() => setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, read: true } : entry))}
                  className="cursor-pointer rounded-xl p-3 outline-none transition hover:bg-[hsl(var(--muted))] focus:bg-[hsl(var(--muted))]"
                >
                  <div className="flex gap-3">
                    <span className={cn("mt-1 size-2 shrink-0 rounded-full", item.read ? "bg-[hsl(var(--border))]" : "bg-[hsl(var(--primary))]")} />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{item.description}</p>
                      <p className="mt-1.5 text-[0.68rem] font-bold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">{item.time}</p>
                    </div>
                  </div>
                </DropdownMenu.Item>
              ))
            )}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function SidebarProfile({ session, onLogout }: { session: AdminSession; onLogout: () => Promise<void> }) {
  return (
    <div className="rounded-2xl bg-[hsl(var(--sidebar-muted))] p-3">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--primary)/0.18)] text-sm font-extrabold text-[hsl(var(--sidebar-foreground))]">
          {session.name.split(" ").slice(0, 2).map((part) => part[0]).join("")}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-[hsl(var(--sidebar-foreground))]">{session.name}</p>
          <p className="truncate text-[0.68rem] font-semibold text-[hsl(var(--sidebar-foreground)/0.55)]">{session.role}</p>
        </div>
        <button type="button" onClick={() => void onLogout()} className="flex size-9 items-center justify-center rounded-xl text-[hsl(var(--sidebar-foreground)/0.62)] hover:bg-[hsl(var(--sidebar-foreground)/0.08)] hover:text-[hsl(var(--sidebar-foreground))]" aria-label="Sign out" title="Sign out">
          <FiLogOut aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

  const sessionQuery = useQuery({
    queryKey: ["admin-session"],
    queryFn: async (): Promise<AdminSession> => {
      if (apiBase) {
        const response = await axios.get<AdminSession>(`${apiBase}/api/v1/admin/auth/session`, { withCredentials: true });
        return response.data;
      }
      const stored = localStorage.getItem("chd-admin-session");
      if (!stored) throw new Error("UNAUTHENTICATED");
      return JSON.parse(stored) as AdminSession;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (sessionQuery.isError) {
      router.replace("/login");
    }
  }, [router, sessionQuery.isError]);

  const currentTitle = useMemo(() => {
    return navigation.find((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)))?.label ?? "Administration";
  }, [pathname]);

  const handleLogout = async () => {
    try {
      if (apiBase) {
        await axios.post(`${apiBase}/api/v1/admin/auth/logout`, undefined, { withCredentials: true });
      }
    } finally {
      localStorage.removeItem("chd-admin-session");
      toast.success("You have been signed out.");
      router.replace("/login");
      router.refresh();
    }
  };

  if (sessionQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <div className="mx-auto size-12 animate-spin rounded-full border-4 border-[hsl(var(--muted))] border-t-[hsl(var(--primary))]" />
          <p className="mt-4 text-sm font-bold text-[hsl(var(--muted-foreground))]">Verifying admin access…</p>
        </div>
      </div>
    );
  }

  if (sessionQuery.isError || !sessionQuery.data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="clinical-card max-w-md p-7 text-center">
          <p className="font-extrabold">Admin session required</p>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Redirecting to secure sign in.</p>
        </div>
      </div>
    );
  }

  const session = sessionQuery.data;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17.5rem_1fr]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17.5rem] flex-col bg-[hsl(var(--sidebar))] p-4 lg:flex">
        <div className="px-2 py-2"><Brand /></div>
        <div className="my-5 h-px bg-[hsl(var(--sidebar-foreground)/0.1)]" />
        <div className="min-h-0 flex-1 overflow-y-auto pr-1"><Navigation /></div>
        <div className="mt-4"><SidebarProfile session={session} onLogout={handleLogout} /></div>
      </aside>

      <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-[hsl(var(--overlay)/0.56)] backdrop-blur-sm lg:hidden" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-[min(19rem,88vw)] flex-col bg-[hsl(var(--sidebar))] p-4 shadow-2xl outline-none lg:hidden">
            <Dialog.Title className="sr-only">Admin navigation</Dialog.Title>
            <div className="flex items-center justify-between px-2 py-2">
              <Brand />
              <Dialog.Close asChild>
                <button type="button" className="flex size-10 items-center justify-center rounded-xl text-[hsl(var(--sidebar-foreground)/0.72)] hover:bg-[hsl(var(--sidebar-muted))]" aria-label="Close navigation">
                  <FiX aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
            <div className="my-5 h-px bg-[hsl(var(--sidebar-foreground)/0.1)]" />
            <div className="min-h-0 flex-1 overflow-y-auto"><Navigation onNavigate={() => setMobileOpen(false)} /></div>
            <div className="mt-4"><SidebarProfile session={session} onLogout={handleLogout} /></div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <div className="min-w-0 lg:col-start-2">
        <header className="sticky top-0 z-30 border-b border-[hsl(var(--border))] bg-[hsl(var(--background)/0.84)] backdrop-blur-xl">
          <div className="flex h-[4.5rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button type="button" onClick={() => setMobileOpen(true)} className="clinical-button clinical-button-secondary size-10 p-0 lg:hidden" aria-label="Open navigation">
              <FiMenu aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold sm:text-base">{currentTitle}</p>
              <p className="hidden text-xs text-[hsl(var(--muted-foreground))] sm:block">Clinical operations and governance</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Link href="/cases" className="clinical-button clinical-button-secondary hidden min-h-10 px-3 md:inline-flex">
                <FiSearch aria-hidden="true" /> Find case
              </Link>
              <ThemeToggle />
              <NotificationsMenu />
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button type="button" className="ml-1 flex size-10 items-center justify-center rounded-xl bg-[hsl(var(--secondary))] text-xs font-extrabold text-[hsl(var(--secondary-foreground))]" aria-label="Open admin account menu">
                    {session.name.split(" ").slice(0, 2).map((part) => part[0]).join("")}
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content align="end" sideOffset={10} className="clinical-card z-50 w-64 p-2 shadow-2xl">
                    <DropdownMenu.Label className="px-3 py-2">
                      <p className="truncate text-sm font-extrabold">{session.name}</p>
                      <p className="truncate text-xs font-medium text-[hsl(var(--muted-foreground))]">{session.email}</p>
                    </DropdownMenu.Label>
                    <DropdownMenu.Separator className="my-1 h-px bg-[hsl(var(--border))]" />
                    <DropdownMenu.Item asChild>
                      <Link href="/profile" className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold outline-none hover:bg-[hsl(var(--muted))] focus:bg-[hsl(var(--muted))]">
                        <FiUser aria-hidden="true" /> Admin profile
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link href="/settings" className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold outline-none hover:bg-[hsl(var(--muted))] focus:bg-[hsl(var(--muted))]">
                        <FiSettings aria-hidden="true" /> Settings
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Separator className="my-1 h-px bg-[hsl(var(--border))]" />
                    <DropdownMenu.Item onSelect={() => void handleLogout()} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-[hsl(var(--destructive))] outline-none hover:bg-[hsl(var(--destructive)/0.08)] focus:bg-[hsl(var(--destructive)/0.08)]">
                      <FiLogOut aria-hidden="true" /> Sign out
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className="p-4 sm:p-6 lg:p-8"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AdminShell>{children}</AdminShell>;
}
