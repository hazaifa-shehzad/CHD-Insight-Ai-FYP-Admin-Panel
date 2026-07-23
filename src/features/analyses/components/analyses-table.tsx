"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { motion } from "motion/react";
import {
  HiOutlineBolt,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineEye,
  HiOutlineMagnifyingGlass,
} from "react-icons/hi2";

import { RetryAnalysisDialog } from "@/features/analyses/components/retry-analysis-dialog";
import { useAnalyses } from "@/features/analyses/hooks/use-analyses";
import type {
  AdminAnalysisListItem,
  AnalysisModality,
  AnalysisStatus,
} from "@/features/analyses/types/analysis.types";

interface AnalysesTableProps {
  onSelectAnalysis: (analysisId: string) => void;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const formatLabel = (value: string) =>
  value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());

const statusClasses: Record<AnalysisStatus, string> = {
  queued: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  processing:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  completed:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  failed: "border-destructive/20 bg-destructive/10 text-destructive",
  cancelled: "border-border bg-muted text-muted-foreground",
};

const formatDuration = (durationMs?: number | null) => {
  if (durationMs == null) return "—";
  const seconds = Math.round(durationMs / 1000);
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
};

function TableSkeleton() {
  return (
    <div className="space-y-3 p-5" aria-label="Loading analyses" aria-busy="true">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="grid grid-cols-7 gap-4">
          {Array.from({ length: 7 }, (_, cellIndex) => (
            <div key={cellIndex} className="h-10 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function AnalysesTable({ onSelectAnalysis }: AnalysesTableProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AnalysisStatus | "all">("all");
  const [modality, setModality] = useState<AnalysisModality | "all">("all");
  const deferredSearch = useDeferredValue(search.trim());

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, status, modality, pageSize]);

  const analysesQuery = useAnalyses({
    page,
    pageSize,
    search: deferredSearch || undefined,
    status,
    modality,
    sortBy: "queuedAt",
    sortOrder: "desc",
  });

  const columns = useMemo<ColumnDef<AdminAnalysisListItem>[]>(
    () => [
      {
        accessorKey: "referenceCode",
        header: "Analysis",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-foreground">{row.original.referenceCode}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Case {row.original.case.referenceCode}
            </p>
          </div>
        ),
      },
      {
        id: "doctor",
        header: "Doctor",
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-medium text-foreground">{row.original.doctor.name}</p>
            <p className="mt-0.5 max-w-44 truncate text-xs text-muted-foreground">
              {row.original.doctor.email}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "modality",
        header: "Modality",
        cell: ({ getValue }) => (
          <span className="text-sm text-foreground">{formatLabel(getValue<string>())}</span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => {
          const value = getValue<AnalysisStatus>();
          return (
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[value]}`}
            >
              {formatLabel(value)}
            </span>
          );
        },
      },
      {
        id: "result",
        header: "Result",
        cell: ({ row }) =>
          row.original.result ? (
            <div>
              <p className="text-sm font-medium text-foreground">
                {row.original.result.predictedClass}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {(row.original.result.confidence * 100).toFixed(1)}% confidence
              </p>
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">Pending</span>
          ),
      },
      {
        accessorKey: "durationMs",
        header: "Duration",
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {formatDuration(getValue<number | null>())}
          </span>
        ),
      },
      {
        accessorKey: "queuedAt",
        header: "Queued",
        cell: ({ getValue }) => (
          <time className="whitespace-nowrap text-sm text-muted-foreground">
            {dateFormatter.format(new Date(getValue<string>()))}
          </time>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            {row.original.status === "failed" ? (
              <RetryAnalysisDialog
                analysisId={row.original.id}
                analysisReference={row.original.referenceCode}
                compact
              />
            ) : null}
            <button
              type="button"
              onClick={() => onSelectAnalysis(row.original.id)}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`View analysis ${row.original.referenceCode}`}
            >
              <HiOutlineEye className="size-4" />
            </button>
          </div>
        ),
      },
    ],
    [onSelectAnalysis],
  );

  const table = useReactTable({
    data: analysesQuery.data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: analysesQuery.data?.totalPages ?? 0,
  });

  const totalPages = Math.max(analysesQuery.data?.totalPages ?? 1, 1);
  const total = analysesQuery.data?.total ?? 0;
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
    >
      <div className="border-b border-border p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-foreground">Analysis monitoring</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitor inference progress, failures, and read-only model results.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:flex">
            <label className="relative sm:col-span-2 lg:w-72">
              <span className="sr-only">Search analyses</span>
              <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search analysis or case"
                className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <label>
              <span className="sr-only">Filter by status</span>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as AnalysisStatus | "all")}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="all">All statuses</option>
                <option value="queued">Queued</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </label>
            <label>
              <span className="sr-only">Filter by modality</span>
              <select
                value={modality}
                onChange={(event) =>
                  setModality(event.target.value as AnalysisModality | "all")
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="all">All modalities</option>
                <option value="clinical">Clinical</option>
                <option value="ultrasound">Ultrasound</option>
                <option value="multimodal">Multimodal</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] border-collapse text-left">
          <thead className="bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    className="border-b border-border px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          {!analysesQuery.isLoading && !analysesQuery.isError ? (
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b border-border/70 last:border-0 hover:bg-muted/25">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-5 py-4 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ) : null}
        </table>
      </div>

      {analysesQuery.isLoading ? <TableSkeleton /> : null}

      {analysesQuery.isError ? (
        <div className="border-t border-border p-10 text-center">
          <p className="font-medium text-foreground">Unable to load analyses</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Check the API connection and try again.
          </p>
          <button
            type="button"
            onClick={() => void analysesQuery.refetch()}
            className="mt-4 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Try again
          </button>
        </div>
      ) : null}

      {!analysesQuery.isLoading &&
      !analysesQuery.isError &&
      table.getRowModel().rows.length === 0 ? (
        <div className="border-t border-border p-12 text-center">
          <HiOutlineBolt className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 font-medium text-foreground">No analyses found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Adjust the search or filters to view other analyses.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {rangeStart}–{rangeEnd} of {total.toLocaleString()}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Rows
            <select
              value={pageSize}
              onChange={(event) =>
                setPageSize(Number(event.target.value) as (typeof PAGE_SIZE_OPTIONS)[number])
              }
              className="h-9 rounded-xl border border-input bg-background px-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(current - 1, 1))}
            disabled={page <= 1 || analysesQuery.isFetching}
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Previous page"
          >
            <HiOutlineChevronLeft className="size-4" />
          </button>
          <span className="min-w-24 text-center text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(current + 1, totalPages))}
            disabled={page >= totalPages || analysesQuery.isFetching}
            className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Next page"
          >
            <HiOutlineChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
