"use client";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  FiActivity,
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiClipboard,
  FiCpu,
  FiDownload,
  FiEye,
  FiFileText,
  FiInfo,
  FiLoader,
  FiRefreshCw,
  FiUser,
} from "react-icons/fi";

import { downloadAnalysisReport } from "@/features/analyses/api/analyses.api";
import { ApiError } from "@/lib/api/api-error";

type AnalysisDetail = {
  id: string;
  caseId: string;
  patientCode: string;
  doctor: string;
  organization: string;
  status: "Queued" | "Processing" | "Completed" | "Failed";
  completedAt: string | null;
  modelVersion: string;
  prediction: { label: string; confidence: number } | null;
  alternatives: Array<{ label: string; confidence: number }>;
  explainability: {
    imageSummary: string;
    clinicalSummary: string;
    generatedAt: string;
  } | null;
  reportAvailable: boolean;
  review: { status: "Pending" | "Reviewed"; feedbackId?: string };
  processing: Array<{ stage: string; durationMs: number; status: "complete" | "failed" }>;
};

function buildDetail(id: string): AnalysisDetail {
  return {
    id,
    caseId: id.replace("AN", "CHD"),
    patientCode: "PT-2B70",
    doctor: "Dr. Bilal Ahmed",
    organization: "Capital Medical Centre",
    status: "Completed",
    completedAt: "2026-07-23T17:47:00+05:00",
    modelVersion: "MVP-1.0.0",
    prediction: { label: "Tetralogy of Fallot", confidence: 0.918 },
    alternatives: [
      { label: "Ventricular Septal Defect", confidence: 0.041 },
      { label: "Atrial Septal Defect", confidence: 0.019 },
      { label: "Transposition of the Great Arteries", confidence: 0.013 },
      { label: "Coarctation of the Aorta", confidence: 0.009 },
    ],
    explainability: {
      imageSummary: "The image branch focused on cardiac outflow tract and ventricular alignment regions across the selected frames.",
      clinicalSummary: "The clinical branch assigned higher importance to gestational measurements and recorded cardiac indicators included in the case.",
      generatedAt: "2026-07-23T17:47:00+05:00",
    },
    reportAvailable: true,
    review: { status: id.endsWith("14") ? "Reviewed" : "Pending", feedbackId: id.endsWith("14") ? "FDB-014" : undefined },
    processing: [
      { stage: "Input validation", durationMs: 420, status: "complete" },
      { stage: "Image feature extraction", durationMs: 2810, status: "complete" },
      { stage: "Clinical feature processing", durationMs: 680, status: "complete" },
      { stage: "Multimodal fusion", durationMs: 1130, status: "complete" },
      { stage: "Classification and explanation", durationMs: 970, status: "complete" },
    ],
  };
}

async function fetchAnalysis(id: string): Promise<AnalysisDetail> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  if (!apiBase) return new Promise((resolve) => window.setTimeout(() => resolve(buildDetail(id)), 360));
  const response = await axios.get<AnalysisDetail>(`${apiBase}/api/v1/admin/analyses/${id}`, { withCredentials: true });
  return response.data;
}

export default function AnalysisDetailPage() {
  const params = useParams<{ analysisId: string }>();
  const analysisId = decodeURIComponent(params.analysisId);
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);
  const query = useQuery({ queryKey: ["admin-analysis", analysisId], queryFn: () => fetchAnalysis(analysisId), enabled: Boolean(analysisId) });

  const copyId = async () => {
    await navigator.clipboard.writeText(analysisId);
    toast.success("Analysis ID copied.");
  };

  const downloadReport = async () => {
    if (isDownloadingReport) return;

    setIsDownloadingReport(true);
    let objectUrl: string | undefined;

    try {
      const report = await downloadAnalysisReport(analysisId);
      objectUrl = URL.createObjectURL(report.blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = report.filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();

      const downloadedObjectUrl = objectUrl;
      objectUrl = undefined;
      window.setTimeout(() => URL.revokeObjectURL(downloadedObjectUrl), 0);
      toast.success("Report download started.");
    } catch (error) {
      const description =
        error instanceof ApiError && error.statusCode === 404
          ? "A finalized report is not available for this analysis."
          : error instanceof Error
            ? error.message
            : "Unable to download the report.";

      toast.error("Report download failed.", { description });
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setIsDownloadingReport(false);
    }
  };

  if (query.isLoading) return <div className="space-y-5"><div className="clinical-skeleton h-24" /><div className="grid gap-5 lg:grid-cols-3"><div className="clinical-skeleton h-80 lg:col-span-2" /><div className="clinical-skeleton h-80" /></div></div>;

  if (query.isError || !query.data) return <section className="clinical-card p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h1 className="mt-3 text-xl font-extrabold">Analysis details unavailable</h1><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4"><FiRefreshCw /> Retry</button></section>;

  const item = query.data;
  const canDownloadReport =
    item.status === "Completed" && item.reportAvailable;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/analyses" className="inline-flex items-center gap-2 text-xs font-extrabold text-[hsl(var(--primary))] hover:underline"><FiArrowLeft /> Back to analyses</Link>
          <div className="mt-3 flex flex-wrap items-center gap-3"><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{item.id}</h1><span className="clinical-badge bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]"><FiCheckCircle />{item.status}</span></div>
          <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Case {item.caseId} • Model {item.modelVersion}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void copyId()} className="clinical-button clinical-button-secondary"><FiClipboard /> Copy ID</button>
          {canDownloadReport ? (
            <button
              type="button"
              onClick={() => void downloadReport()}
              disabled={isDownloadingReport}
              aria-busy={isDownloadingReport}
              className="clinical-button clinical-button-secondary"
            >
              {isDownloadingReport ? <FiLoader className="animate-spin" /> : <FiDownload />}
              {isDownloadingReport ? "Downloading..." : "Download Report"}
            </button>
          ) : null}
          <button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-secondary size-11 p-0" aria-label="Refresh analysis"><FiRefreshCw /></button>
        </div>
      </section>

      <div className="rounded-2xl border border-[hsl(var(--primary)/0.25)] bg-[hsl(var(--secondary)/0.72)] p-4 text-sm leading-6 text-[hsl(var(--secondary-foreground))]">
        <div className="flex gap-3"><FiInfo className="mt-1 shrink-0" /><p><strong>Read-only clinical output.</strong> Administrators can monitor this result but cannot edit the prediction, confidence score, CHD class, or explainability information.</p></div>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <article className="clinical-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[hsl(var(--primary))]">Primary result</p><h2 className="mt-2 text-2xl font-extrabold">{item.prediction?.label ?? "Result not available"}</h2></div><FiActivity className="size-7 text-[hsl(var(--primary))]" /></div>
          {item.prediction ? (
            <div className="mt-6">
              <div className="flex items-end justify-between gap-4"><span className="text-sm font-bold text-[hsl(var(--muted-foreground))]">Model confidence</span><strong className="text-3xl">{(item.prediction.confidence * 100).toFixed(1)}%</strong></div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-[hsl(var(--muted))]"><div className="h-full rounded-full bg-[hsl(var(--primary))]" style={{ width: `${item.prediction.confidence * 100}%` }} /></div>
            </div>
          ) : null}
          <div className="mt-7 border-t border-[hsl(var(--border))] pt-5"><h3 className="text-sm font-extrabold">Alternative class scores</h3><div className="mt-4 space-y-3">{item.alternatives.map((entry) => <div key={entry.label}><div className="flex items-center justify-between gap-4 text-xs"><span className="font-bold">{entry.label}</span><span className="text-[hsl(var(--muted-foreground))]">{(entry.confidence * 100).toFixed(1)}%</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[hsl(var(--muted))]"><div className="h-full bg-[hsl(var(--chart-3))]" style={{ width: `${Math.max(entry.confidence * 100, 1)}%` }} /></div></div>)}</div></div>
        </article>

        <aside className="space-y-5">
          <article className="clinical-card p-5"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiUser /></span><div><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Submitting doctor</p><p className="font-extrabold">{item.doctor}</p></div></div><p className="mt-3 text-xs text-[hsl(var(--muted-foreground))]">{item.organization}</p></article>
          <article className="clinical-card p-5"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiFileText /></span><div><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Linked case</p><Link href={`/cases/${item.caseId}`} className="font-extrabold text-[hsl(var(--primary))] hover:underline">{item.caseId}</Link></div></div><p className="mt-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">Patient {item.patientCode}</p></article>
          <article className="clinical-card p-5"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-[hsl(var(--accent))] text-[hsl(var(--success))]"><FiEye /></span><div><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Doctor review</p><p className="font-extrabold">{item.review.status}</p></div></div>{item.review.feedbackId ? <Link href="/feedback" className="clinical-button clinical-button-secondary mt-4 w-full">View feedback</Link> : <p className="mt-3 text-xs leading-5 text-[hsl(var(--muted-foreground))]">Feedback has not yet been submitted.</p>}</article>
        </aside>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="clinical-card p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiEye /></span><div><h2 className="text-lg font-extrabold">Explainability summary</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">Generated {item.explainability ? new Date(item.explainability.generatedAt).toLocaleString() : "with the analysis"}</p></div></div>{item.explainability ? <div className="mt-5 space-y-4"><div className="rounded-xl bg-[hsl(var(--muted)/0.56)] p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-[hsl(var(--primary))]">Image branch</p><p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{item.explainability.imageSummary}</p></div><div className="rounded-xl bg-[hsl(var(--muted)/0.56)] p-4"><p className="text-xs font-extrabold uppercase tracking-wide text-[hsl(var(--primary))]">Clinical branch</p><p className="mt-2 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{item.explainability.clinicalSummary}</p></div></div> : <p className="mt-5 text-sm text-[hsl(var(--muted-foreground))]">Explainability is not available for this analysis.</p>}</article>

        <article className="clinical-card p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiCpu /></span><div><h2 className="text-lg font-extrabold">Processing details</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">Monitoring metadata</p></div></div><div className="mt-5 space-y-3">{item.processing.map((stage) => <div key={stage.stage} className="flex items-center justify-between gap-4 rounded-xl border border-[hsl(var(--border))] px-3.5 py-3"><span className="flex items-center gap-2 text-sm font-bold">{stage.status === "complete" ? <FiCheckCircle className="text-[hsl(var(--success))]" /> : <FiAlertCircle className="text-[hsl(var(--destructive))]" />}{stage.stage}</span><span className="text-xs font-bold text-[hsl(var(--muted-foreground))]">{stage.durationMs.toLocaleString()} ms</span></div>)}</div><p className="mt-4 text-xs text-[hsl(var(--muted-foreground))]">Completed {item.completedAt ? new Date(item.completedAt).toLocaleString() : "—"}</p></article>
      </section>
    </div>
  );
}
