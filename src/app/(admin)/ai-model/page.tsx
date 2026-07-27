"use client";

import { useQuery } from "@tanstack/react-query";
import {
  FiActivity,
  FiAlertCircle,
  FiCheckCircle,
  FiCpu,
  FiDatabase,
  FiEye,
  FiInfo,
  FiLayers,
  FiRefreshCw,
  FiShield,
} from "react-icons/fi";
import { apiClient } from "@/lib/api/api-client";
import type { ModelMetadata } from "@/domain/admin-contracts";

type ModelInfo = {
  name: string;
  version: string;
  status: "Available" | "Unavailable" | "Maintenance";
  task: string;
  modalities: string[];
  supportedClasses: string[];
  architecture: Array<{ component: string; purpose: string }>;
  validation: Array<{ label: string; value: string }>;
  lastSyncedAt: string;
  serviceEndpoint: string;
  limitations: string[];
};

const demoModel: ModelInfo = {
  name: "CHD Insight Multimodal Classifier",
  version: "cardium-26-v0-provisional",
  status: "Available",
  task: "Prenatal CHD decision-support screening using validated ultrasound images and structured clinical inputs.",
  modalities: ["Prenatal ultrasound", "Structured clinical data"],
  supportedClasses: [
    "CHD",
    "Non-CHD",
  ],
  architecture: [
    { component: "Image encoder", purpose: "Extracts visual features from validated prenatal ultrasound frames." },
    { component: "Clinical encoder", purpose: "Processes normalized structured clinical measurements and indicators." },
    { component: "Multimodal fusion", purpose: "Combines image and clinical feature representations." },
    { component: "Classification head", purpose: "Produces the read-only screening class and confidence distribution." },
    { component: "Explainability layer", purpose: "Generates image and clinical contribution summaries for review." },
  ],
  validation: [
    { label: "Demonstration AUC", value: "Demonstration value" },
    { label: "Demonstration sensitivity", value: "Demonstration value" },
    { label: "Demonstration specificity", value: "Demonstration value" },
    { label: "Metadata mode", value: "Demonstration model" },
  ],
  lastSyncedAt: "2026-07-23T19:48:00+05:00",
  serviceEndpoint: "Connected through the configured FastAPI AI service",
  limitations: [
    "The model supports clinical decision support and does not replace specialist diagnosis.",
    "Outputs depend on the quality and completeness of submitted ultrasound and clinical inputs.",
    "The MVP does not provide segmentation or administrator-controlled model training.",
  ],
};

async function fetchModelInfo(): Promise<ModelInfo> {
  const response = await apiClient.get<ModelMetadata>("/admin/ai-model");
  const metadata = response.data;
  return {
    ...demoModel,
    name: metadata.name,
    version: metadata.version,
    status: metadata.status === "AVAILABLE" ? "Available" : metadata.status === "MAINTENANCE" ? "Maintenance" : "Unavailable",
    task: metadata.task,
    modalities: metadata.modalities.map((item) => item === "ULTRASOUND" ? "Validated ultrasound images" : "Structured clinical inputs"),
    supportedClasses: metadata.supportedResults.map((item) => item === "NON_CHD" ? "Non-CHD" : "CHD"),
    lastSyncedAt: metadata.lastSyncedAt,
    limitations: [...metadata.limitations, "Demonstration clinical preprocessing and image preprocessing are shown until approved model metadata is connected."],
  };
}

export default function AiModelPage() {
  const query = useQuery({ queryKey: ["admin-ai-model"], queryFn: fetchModelInfo });

  if (query.isLoading) return <div className="space-y-6"><div className="clinical-skeleton h-28" /><div className="grid gap-5 lg:grid-cols-3"><div className="clinical-skeleton h-72 lg:col-span-2" /><div className="clinical-skeleton h-72" /></div></div>;

  if (query.isError || !query.data) {
    return <section className="clinical-card p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h1 className="mt-3 text-xl font-extrabold">Model information unavailable</h1><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">The configured AI service metadata could not be retrieved.</p><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4"><FiRefreshCw /> Retry</button></section>;
  }

  const model = query.data;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">Read-only model registry</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">AI model information</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">View the active MVP model configuration and validation summary. Training, deployment, datasets, and prediction editing are intentionally unavailable.</p>
        </div>
        <button type="button" disabled={query.isFetching} onClick={() => void query.refetch()} className="clinical-button clinical-button-secondary"><FiRefreshCw className={query.isFetching ? "animate-spin" : undefined} /> Refresh metadata</button>
      </section>

      <section className="clinical-card overflow-hidden">
        <div className="bg-[linear-gradient(120deg,hsl(var(--primary)/0.14),hsl(var(--chart-3)/0.08),transparent)] p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"><FiCpu className="size-7" /></span>
              <div><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-extrabold">{model.name}</h2><span className={`clinical-badge ${model.status === "Available" ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]" : model.status === "Maintenance" ? "bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]" : "bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]"}`}><FiCheckCircle />{model.status}</span></div><p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Version {model.version}</p></div>
            </div>
            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.78)] px-4 py-3 text-sm"><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Last synchronized</p><p className="mt-1 font-extrabold">{new Date(model.lastSyncedAt).toLocaleString()}</p></div>
          </div>
        </div>
        <div className="border-t border-[hsl(var(--border))] p-5 sm:p-7"><p className="text-xs font-extrabold uppercase tracking-wide text-[hsl(var(--primary))]">Model task</p><p className="mt-2 max-w-4xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">{model.task}</p></div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {model.validation.map((metric, index) => {
          const icons = [FiActivity, FiEye, FiShield, FiDatabase];
          const Icon = icons[index] ?? FiInfo;
          return <article key={metric.label} className="clinical-card p-5"><span className="flex size-10 items-center justify-center rounded-xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><Icon /></span><p className="mt-4 text-xs font-bold text-[hsl(var(--muted-foreground))]">{metric.label}</p><p className="mt-1 text-xl font-extrabold">{metric.value}</p></article>;
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <article className="clinical-card p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiLayers /></span><div><h2 className="text-lg font-extrabold">Model architecture</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">High-level production components</p></div></div>
          <div className="mt-5 space-y-3">{model.architecture.map((item, index) => <div key={item.component} className="flex gap-4 rounded-xl border border-[hsl(var(--border))] p-4"><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--muted))] text-xs font-extrabold">{index + 1}</span><div><h3 className="text-sm font-extrabold">{item.component}</h3><p className="mt-1 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{item.purpose}</p></div></div>)}</div>
        </article>

        <aside className="space-y-6">
          <article className="clinical-card p-5 sm:p-6"><h2 className="text-lg font-extrabold">Supported modalities</h2><div className="mt-4 flex flex-wrap gap-2">{model.modalities.map((item) => <span key={item} className="clinical-badge bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]">{item}</span>)}</div><p className="mt-4 text-xs leading-5 text-[hsl(var(--muted-foreground))]">{model.serviceEndpoint}</p></article>
          <article className="clinical-card p-5 sm:p-6"><h2 className="text-lg font-extrabold">Supported classes</h2><div className="mt-4 space-y-2">{model.supportedClasses.map((item) => <div key={item} className="flex items-center gap-2 text-sm"><FiCheckCircle className="shrink-0 text-[hsl(var(--success))]" /><span>{item}</span></div>)}</div></article>
        </aside>
      </section>

      <section className="clinical-card p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]"><FiInfo /></span><div><h2 className="text-lg font-extrabold">Clinical limitations</h2><p className="text-xs text-[hsl(var(--muted-foreground))]">Important usage boundaries</p></div></div><ul className="mt-5 grid gap-3 md:grid-cols-3">{model.limitations.map((item) => <li key={item} className="rounded-xl bg-[hsl(var(--muted)/0.56)] p-4 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{item}</li>)}</ul></section>
    </div>
  );
}
