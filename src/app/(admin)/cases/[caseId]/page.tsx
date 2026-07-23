"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FiActivity,
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiImage,
  FiRefreshCw,
  FiUser,
} from "react-icons/fi";

type CaseDetail = {
  id: string;
  patientCode: string;
  doctor: string;
  organization: string;
  status: "Submitted" | "Queued" | "Processing" | "Completed" | "Failed";
  submittedAt: string;
  updatedAt: string;
  ultrasound: { fileName: string; frames: number; format: string; received: boolean };
  clinical: { fieldsReceived: number; fieldsExpected: number; received: boolean };
  analysisId?: string;
  failureReason?: string;
  timeline: Array<{ label: string; time: string; complete: boolean; detail: string }>;
};

const demoDetails: Record<string, CaseDetail> = {
  "CHD-2407-143": {
    id: "CHD-2407-143",
    patientCode: "PT-8F31",
    doctor: "Dr. Ayesha Rahman",
    organization: "Islamabad Clinical Centre",
    status: "Processing",
    submittedAt: "2026-07-23T18:21:00+05:00",
    updatedAt: "2026-07-23T18:29:00+05:00",
    ultrasound: { fileName: "prenatal-study-8F31.dcm", frames: 124, format: "DICOM", received: true },
    clinical: { fieldsReceived: 42, fieldsExpected: 42, received: true },
    timeline: [
      { label: "Case submitted", time: "6:21 PM", complete: true, detail: "Clinical and ultrasound inputs received." },
      { label: "Input validation", time: "6:23 PM", complete: true, detail: "Required fields and image file passed validation." },
      { label: "Queued for analysis", time: "6:24 PM", complete: true, detail: "Case entered the AI processing queue." },
      { label: "Multimodal processing", time: "6:29 PM", complete: false, detail: "Image and clinical features are being processed." },
    ],
  },
};

function buildFallback(id: string): CaseDetail {
  return {
    id,
    patientCode: "PT-2B70",
    doctor: "Dr. Bilal Ahmed",
    organization: "Capital Medical Centre",
    status: "Completed",
    submittedAt: "2026-07-23T17:40:00+05:00",
    updatedAt: "2026-07-23T17:47:00+05:00",
    ultrasound: { fileName: "prenatal-study-2B70.dcm", frames: 98, format: "DICOM", received: true },
    clinical: { fieldsReceived: 42, fieldsExpected: 42, received: true },
    analysisId: id.replace("CHD", "AN"),
    timeline: [
      { label: "Case submitted", time: "5:40 PM", complete: true, detail: "Clinical and ultrasound inputs received." },
      { label: "Input validation", time: "5:41 PM", complete: true, detail: "Required fields and image file passed validation." },
      { label: "Multimodal processing", time: "5:45 PM", complete: true, detail: "Image and clinical features were processed." },
      { label: "Analysis completed", time: "5:47 PM", complete: true, detail: "Read-only result is available to the submitting doctor." },
    ],
  };
}

async function fetchCase(id: string): Promise<CaseDetail> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  if (!apiBase) return new Promise((resolve) => window.setTimeout(() => resolve(demoDetails[id] ?? buildFallback(id)), 350));
  const response = await axios.get<CaseDetail>(`${apiBase}/api/v1/admin/cases/${id}`, { withCredentials: true });
  return response.data;
}

export default function CaseDetailPage() {
  const params = useParams<{ caseId: string }>();
  const caseId = decodeURIComponent(params.caseId);
  const query = useQuery({ queryKey: ["admin-case", caseId], queryFn: () => fetchCase(caseId), enabled: Boolean(caseId) });


  if (query.isLoading) return <div className="space-y-5"><div className="clinical-skeleton h-24" /><div className="grid gap-5 lg:grid-cols-3"><div className="clinical-skeleton h-72 lg:col-span-2" /><div className="clinical-skeleton h-72" /></div></div>;

  if (query.isError || !query.data) {
    return <section className="clinical-card p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h1 className="mt-3 text-xl font-extrabold">Case details unavailable</h1><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4"><FiRefreshCw /> Retry</button></section>;
  }

  const item = query.data;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/cases" className="inline-flex items-center gap-2 text-xs font-extrabold text-[hsl(var(--primary))] hover:underline"><FiArrowLeft /> Back to cases</Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{item.id}</h1>
            <span className="clinical-badge bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]"><span className="size-1.5 rounded-full bg-current" />{item.status}</span>
          </div>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Patient code {item.patientCode} • Last updated {new Date(item.updatedAt).toLocaleString()}</p>
        </div>
        <button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-secondary"><FiRefreshCw /> Refresh status</button>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <article className="clinical-card p-5"><FiUser className="text-[hsl(var(--primary))]" /><p className="mt-4 text-xs font-bold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">Submitted by</p><p className="mt-1 font-extrabold">{item.doctor}</p><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{item.organization}</p></article>
        <article className="clinical-card p-5"><FiClock className="text-[hsl(var(--primary))]" /><p className="mt-4 text-xs font-bold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">Submitted</p><p className="mt-1 font-extrabold">{new Date(item.submittedAt).toLocaleDateString()}</p><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{new Date(item.submittedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p></article>
        <article className="clinical-card p-5"><FiImage className="text-[hsl(var(--primary))]" /><p className="mt-4 text-xs font-bold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">Ultrasound input</p><p className="mt-1 font-extrabold">{item.ultrasound.frames} frames</p><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{item.ultrasound.format} received</p></article>
        <article className="clinical-card p-5"><FiFileText className="text-[hsl(var(--primary))]" /><p className="mt-4 text-xs font-bold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">Clinical input</p><p className="mt-1 font-extrabold">{item.clinical.fieldsReceived}/{item.clinical.fieldsExpected} fields</p><p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Validated and received</p></article>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <article className="clinical-card p-5 sm:p-6">
          <h2 className="text-lg font-extrabold">Processing timeline</h2>
          <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">Operational status only; clinical results cannot be changed here.</p>
          <div className="mt-6 space-y-0">
            {item.timeline.map((step, index) => (
              <div key={step.label} className="relative flex gap-4 pb-7 last:pb-0">
                {index < item.timeline.length - 1 ? <span className="absolute left-[0.7rem] top-7 h-[calc(100%-1.1rem)] w-px bg-[hsl(var(--border))]" /> : null}
                <span className={`relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${step.complete ? "bg-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" : "bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"}`}>
                  {step.complete ? <FiCheckCircle className="size-3.5" /> : <FiActivity className="size-3.5 animate-pulse" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-extrabold">{step.label}</p><span className="text-xs font-bold text-[hsl(var(--muted-foreground))]">{step.time}</span></div>
                  <p className="mt-1 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </article>

        <aside className="space-y-6">
          <article className="clinical-card p-5 sm:p-6">
            <h2 className="text-lg font-extrabold">Input summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-[hsl(var(--muted-foreground))]">Patient code</dt><dd className="font-mono font-bold">{item.patientCode}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[hsl(var(--muted-foreground))]">Image file</dt><dd className="max-w-48 truncate font-bold" title={item.ultrasound.fileName}>{item.ultrasound.fileName}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[hsl(var(--muted-foreground))]">Input completeness</dt><dd className="font-bold text-[hsl(var(--success))]">Complete</dd></div>
            </dl>
          </article>

          {item.analysisId ? (
            <article className="clinical-card p-5 sm:p-6">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--accent))] text-[hsl(var(--success))]"><FiActivity /></div>
              <h2 className="mt-4 text-lg font-extrabold">Analysis available</h2>
              <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">Review the read-only AI output and its monitoring metadata.</p>
              <Link href={`/analyses/${item.analysisId}`} className="clinical-button clinical-button-primary mt-5 w-full">Open {item.analysisId}</Link>
            </article>
          ) : (
            <article className="clinical-card p-5 sm:p-6">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiActivity className="animate-pulse" /></div>
              <h2 className="mt-4 text-lg font-extrabold">Analysis in progress</h2>
              <p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">A result link will appear after processing completes.</p>
            </article>
          )}
        </aside>
      </section>
    </div>
  );
}
