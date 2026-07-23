"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import { useState } from "react";
import CountUp from "react-countup";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FiActivity,
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiCpu,
  FiFileText,
  FiRefreshCw,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";

type Range = "7d" | "30d" | "90d";

type DashboardData = {
  metrics: {
    totalUsers: number;
    monitoredCases: number;
    completedAnalyses: number;
    pendingFeedback: number;
  };
  trend: Array<{ label: string; cases: number; analyses: number }>;
  distribution: Array<{ name: string; value: number }>;
  status: Array<{ label: string; value: string; state: "healthy" | "warning" }>;
  recent: Array<{
    id: string;
    type: "case" | "analysis" | "feedback";
    title: string;
    detail: string;
    time: string;
    href: string;
  }>;
};

const demoByRange: Record<Range, DashboardData> = {
  "7d": {
    metrics: { totalUsers: 148, monitoredCases: 62, completedAnalyses: 55, pendingFeedback: 9 },
    trend: [
      { label: "Fri", cases: 6, analyses: 5 },
      { label: "Sat", cases: 8, analyses: 7 },
      { label: "Sun", cases: 7, analyses: 7 },
      { label: "Mon", cases: 11, analyses: 9 },
      { label: "Tue", cases: 9, analyses: 8 },
      { label: "Wed", cases: 12, analyses: 11 },
      { label: "Thu", cases: 9, analyses: 8 },
    ],
    distribution: [
      { name: "Completed", value: 55 },
      { name: "Processing", value: 4 },
      { name: "Queued", value: 3 },
    ],
    status: [
      { label: "Admin API", value: "Available", state: "healthy" },
      { label: "AI service", value: "Available", state: "healthy" },
      { label: "Processing queue", value: "3 waiting", state: "warning" },
      { label: "Last model sync", value: "12 min ago", state: "healthy" },
    ],
    recent: [
      { id: "1", type: "analysis", title: "Analysis AN-2407-018 completed", detail: "Review-ready with clinician feedback pending", time: "8 min ago", href: "/analyses/AN-2407-018" },
      { id: "2", type: "case", title: "Case CHD-2407-143 submitted", detail: "Ultrasound and clinical inputs received", time: "31 min ago", href: "/cases/CHD-2407-143" },
      { id: "3", type: "feedback", title: "Doctor feedback received", detail: "Feedback added to analysis AN-2407-014", time: "1 hr ago", href: "/feedback" },
      { id: "4", type: "case", title: "Case CHD-2407-139 updated", detail: "Processing moved from queued to completed", time: "2 hr ago", href: "/cases/CHD-2407-139" },
    ],
  },
  "30d": {
    metrics: { totalUsers: 148, monitoredCases: 248, completedAnalyses: 226, pendingFeedback: 23 },
    trend: [
      { label: "Week 1", cases: 48, analyses: 42 },
      { label: "Week 2", cases: 57, analyses: 53 },
      { label: "Week 3", cases: 66, analyses: 61 },
      { label: "Week 4", cases: 77, analyses: 70 },
    ],
    distribution: [
      { name: "Completed", value: 226 },
      { name: "Processing", value: 12 },
      { name: "Queued", value: 10 },
    ],
    status: [
      { label: "Admin API", value: "Available", state: "healthy" },
      { label: "AI service", value: "Available", state: "healthy" },
      { label: "Processing queue", value: "10 waiting", state: "warning" },
      { label: "Last model sync", value: "12 min ago", state: "healthy" },
    ],
    recent: demoRecent(),
  },
  "90d": {
    metrics: { totalUsers: 148, monitoredCases: 694, completedAnalyses: 641, pendingFeedback: 41 },
    trend: [
      { label: "May", cases: 201, analyses: 184 },
      { label: "Jun", cases: 226, analyses: 211 },
      { label: "Jul", cases: 267, analyses: 246 },
    ],
    distribution: [
      { name: "Completed", value: 641 },
      { name: "Processing", value: 29 },
      { name: "Queued", value: 24 },
    ],
    status: [
      { label: "Admin API", value: "Available", state: "healthy" },
      { label: "AI service", value: "Available", state: "healthy" },
      { label: "Processing queue", value: "24 waiting", state: "warning" },
      { label: "Last model sync", value: "12 min ago", state: "healthy" },
    ],
    recent: demoRecent(),
  },
};

function demoRecent(): DashboardData["recent"] {
  return [
    { id: "1", type: "analysis", title: "Analysis AN-2407-018 completed", detail: "Review-ready with clinician feedback pending", time: "8 min ago", href: "/analyses/AN-2407-018" },
    { id: "2", type: "case", title: "Case CHD-2407-143 submitted", detail: "Ultrasound and clinical inputs received", time: "31 min ago", href: "/cases/CHD-2407-143" },
    { id: "3", type: "feedback", title: "Doctor feedback received", detail: "Feedback added to analysis AN-2407-014", time: "1 hr ago", href: "/feedback" },
    { id: "4", type: "case", title: "Case CHD-2407-139 updated", detail: "Processing moved from queued to completed", time: "2 hr ago", href: "/cases/CHD-2407-139" },
  ];
}

const metricCards = [
  { key: "totalUsers" as const, label: "Active users", icon: FiUsers, note: "Approved platform accounts" },
  { key: "monitoredCases" as const, label: "Cases monitored", icon: FiFileText, note: "Within selected period" },
  { key: "completedAnalyses" as const, label: "Completed analyses", icon: FiActivity, note: "Read-only AI outputs" },
  { key: "pendingFeedback" as const, label: "Feedback pending", icon: FiClock, note: "Awaiting admin review" },
];

const pieColors = ["hsl(var(--chart-2))", "hsl(var(--chart-4))", "hsl(var(--chart-3))"];

async function getDashboardData(range: Range): Promise<DashboardData> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  if (!apiBase) return new Promise((resolve) => window.setTimeout(() => resolve(demoByRange[range]), 450));
  const response = await axios.get<DashboardData>(`${apiBase}/api/v1/admin/dashboard`, {
    params: { range },
    withCredentials: true,
  });
  return response.data;
}

export default function DashboardPage() {
  const [range, setRange] = useState<Range>("30d");
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["dashboard", range],
    queryFn: () => getDashboardData(range),
  });

  if (query.isLoading) return <DashboardSkeleton />;

  if (query.isError || !query.data) {
    return (
      <section className="clinical-card p-8 text-center">
        <FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-extrabold">Dashboard data unavailable</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">The current operational summary could not be loaded.</p>
        <button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-5">
          <FiRefreshCw aria-hidden="true" /> Retry
        </button>
      </section>
    );
  }

  const data = query.data;

  return (
    <div className="mx-auto max-w-[100rem] space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">Clinical operations overview</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Administration dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">
            Monitor platform activity, case flow, analysis completion, and essential service status without changing clinical AI results.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="dashboard-range" className="sr-only">Dashboard time range</label>
          <select id="dashboard-range" value={range} onChange={(event) => setRange(event.target.value as Range)} className="clinical-input min-w-36">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button type="button" onClick={() => void queryClient.invalidateQueries({ queryKey: ["dashboard", range] })} className="clinical-button clinical-button-secondary size-11 p-0" aria-label="Refresh dashboard" title="Refresh dashboard">
            <FiRefreshCw aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Dashboard metrics">
        {metricCards.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.key} className="clinical-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <span className="clinical-badge bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]">
                  <FiTrendingUp aria-hidden="true" /> Live
                </span>
              </div>
              <p className="mt-5 text-3xl font-extrabold tracking-tight">
                <CountUp end={data.metrics[metric.key]} duration={0.8} separator="," preserveValue />
              </p>
              <h2 className="mt-1 text-sm font-extrabold">{metric.label}</h2>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{metric.note}</p>
            </article>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <article className="clinical-card min-w-0 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold">Case and analysis activity</h2>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Submitted cases compared with completed analyses</p>
            </div>
            <span className="clinical-badge bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]">{range.toUpperCase()}</span>
          </div>
          <div className="mt-6 h-80" aria-label="Case and analysis trend chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="casesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="analysisGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", color: "hsl(var(--foreground))" }} />
                <Area type="monotone" dataKey="cases" stroke="hsl(var(--chart-1))" fill="url(#casesGradient)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="analyses" stroke="hsl(var(--chart-2))" fill="url(#analysisGradient)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-4 text-xs font-bold text-[hsl(var(--muted-foreground))]">
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-[hsl(var(--chart-1))]" /> Cases submitted</span>
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-[hsl(var(--chart-2))]" /> Analyses completed</span>
          </div>
        </article>

        <article className="clinical-card p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Analysis status</h2>
          <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Current distribution in the selected period</p>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.distribution} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3}>
                  {data.distribution.map((entry, index) => <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", color: "hsl(var(--foreground))" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid gap-2">
            {data.distribution.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between rounded-xl bg-[hsl(var(--muted)/0.55)] px-3 py-2.5 text-sm">
                <span className="flex items-center gap-2 font-bold"><span className="size-2.5 rounded-full" style={{ background: pieColors[index] }} />{item.name}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <article className="clinical-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold">Recent activity</h2>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Latest monitored operational events</p>
            </div>
            <Link href="/cases" className="text-xs font-extrabold text-[hsl(var(--primary))] hover:underline">View cases</Link>
          </div>
          <div className="mt-4 divide-y divide-[hsl(var(--border))]">
            {data.recent.map((item) => {
              const Icon = item.type === "case" ? FiFileText : item.type === "analysis" ? FiActivity : FiCheckCircle;
              return (
                <Link key={item.id} href={item.href} className="group flex items-start gap-3 py-4 first:pt-1 last:pb-0">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
                    <Icon aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-extrabold group-hover:text-[hsl(var(--primary))]">{item.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-[hsl(var(--muted-foreground))]">{item.detail}</span>
                    <span className="mt-1.5 block text-[0.67rem] font-bold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">{item.time}</span>
                  </span>
                  <FiArrowRight className="mt-2 shrink-0 text-[hsl(var(--muted-foreground))] transition group-hover:translate-x-1 group-hover:text-[hsl(var(--primary))]" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </article>

        <article className="clinical-card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
              <FiCpu className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">Basic system status</h2>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Small operational summary only</p>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {data.status.map((status) => (
              <div key={status.label} className="flex items-center justify-between gap-4 rounded-xl border border-[hsl(var(--border))] px-3.5 py-3">
                <span className="text-sm font-bold">{status.label}</span>
                <span className={`clinical-badge ${status.state === "healthy" ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]" : "bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]"}`}>
                  <span className="size-1.5 rounded-full bg-current" /> {status.value}
                </span>
              </div>
            ))}
          </div>
          <Link href="/ai-model" className="clinical-button clinical-button-secondary mt-5 w-full">
            View read-only model information <FiArrowRight aria-hidden="true" />
          </Link>
        </article>
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard">
      <div className="clinical-skeleton h-24" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => <div key={index} className="clinical-skeleton h-40" />)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <div className="clinical-skeleton h-[27rem]" />
        <div className="clinical-skeleton h-[27rem]" />
      </div>
    </div>
  );
}
