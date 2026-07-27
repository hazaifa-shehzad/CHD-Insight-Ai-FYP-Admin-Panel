"use client";

import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  FiActivity,
  FiAlertCircle,
  FiArrowRight,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import { AnalysisStatus, FeedbackAdminStatus, type MonitoredAnalysis } from "@/domain/admin-contracts";
import { apiClient } from "@/lib/api/api-client";

function statusClass(status: AnalysisStatus) {
  if (status === AnalysisStatus.COMPLETED) return "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]";
  if (status === AnalysisStatus.FAILED) return "bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]";
  if (status === AnalysisStatus.PROCESSING) return "bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]";
  return "bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]";
}

async function fetchAnalyses(): Promise<MonitoredAnalysis[]> {
  const response = await apiClient.get<MonitoredAnalysis[]>("/admin/analyses");
  return response.data;
}

export default function AnalysesPage() {
  const [sorting, setSorting] = useState<SortingState>([{ id: "completedAt", desc: true }]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | AnalysisStatus>("all");
  const [review, setReview] = useState<"all" | FeedbackAdminStatus>("all");
  const query = useQuery({ queryKey: ["admin-analyses"], queryFn: fetchAnalyses });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((item) => {
      const matchesSearch = !term || [item.id, item.caseId, item.submittedBy.fullName, item.result?.result ?? ""].some((value) => value.toLowerCase().includes(term));
      return matchesSearch && (status === "all" || item.status === status) && (review === "all" || item.feedbackStatus === review);
    });
  }, [query.data, review, search, status]);

  const columns = useMemo<ColumnDef<MonitoredAnalysis>[]>(() => [
    { accessorKey: "id", header: "Analysis", cell: ({ row }) => <div className="min-w-36"><Link href={`/analyses/${row.original.id}`} className="font-extrabold text-[hsl(var(--primary))] hover:underline">{row.original.id}</Link><p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">{row.original.caseId}</p></div> },
    { id: "doctor", header: "Doctor", cell: ({ row }) => <span className="min-w-44 text-sm font-bold">{row.original.submittedBy.fullName}</span> },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <span className={`clinical-badge ${statusClass(getValue<AnalysisStatus>())}`}><span className="size-1.5 rounded-full bg-current" />{getValue<AnalysisStatus>().replaceAll("_", " ")}</span> },
    { id: "result", header: "Read-only result", cell: ({ row }) => <div className="min-w-48"><p className="text-sm font-extrabold">{row.original.result?.result ?? "Not available"}</p><p className="text-xs text-[hsl(var(--muted-foreground))]">{row.original.result ? `${(row.original.result.confidence * 100).toFixed(1)}% confidence` : "Processing required"}</p></div> },
    { id: "reviewStatus", header: "Doctor review", cell: ({ row }) => <span className={`clinical-badge ${row.original.feedbackStatus === FeedbackAdminStatus.REVIEWED ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]" : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"}`}>{row.original.feedbackStatus ?? "PENDING"}</span> },
    { accessorKey: "completedAt", header: "Completed", cell: ({ getValue }) => { const value = getValue<string | null>(); return <span className="whitespace-nowrap text-sm text-[hsl(var(--muted-foreground))]">{value ? new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—"}</span>; } },
    { id: "view", header: "", enableSorting: false, cell: ({ row }) => <Link href={`/analyses/${row.original.id}`} className="clinical-button clinical-button-ghost size-9 min-h-9 p-0" aria-label={`View ${row.original.id}`}><FiArrowRight /></Link> },
  ], []);

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 7 } },
  });

  useEffect(() => table.setPageIndex(0), [search, status, review, table]);

  return (
    <div className="mx-auto max-w-[100rem] space-y-6">
      <section>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">AI output oversight</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Analysis monitoring</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">Monitor processing and doctor review status. Predictions, confidence scores, CHD classes, and explainability outputs are strictly read-only.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Object.values(AnalysisStatus).map((item) => (
          <button key={item} type="button" onClick={() => setStatus(status === item ? "all" : item)} className={`clinical-card p-4 text-left transition hover:-translate-y-0.5 ${status === item ? "ring-2 ring-[hsl(var(--ring))]" : ""}`}>
            <p className="text-2xl font-extrabold">{query.data?.filter((entry) => entry.status === item).length ?? 0}</p>
            <p className="mt-1 text-xs font-bold text-[hsl(var(--muted-foreground))]">{item}</p>
          </button>
        ))}
      </section>

      <section className="clinical-card overflow-hidden">
        <div className="grid gap-3 border-b border-[hsl(var(--border))] p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center">
          <div className="relative min-w-0">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="clinical-input clinical-input-icon-start" placeholder="Search analysis, case, patient, doctor, or result" aria-label="Search analyses" />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value as "all" | AnalysisStatus)} className="clinical-input w-full" aria-label="Filter analysis status">
            <option value="all">All statuses</option>{Object.values(AnalysisStatus).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select value={review} onChange={(event) => setReview(event.target.value as "all" | FeedbackAdminStatus)} className="clinical-input w-full" aria-label="Filter review status">
            <option value="all">All reviews</option>{Object.values(FeedbackAdminStatus).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-secondary size-11 shrink-0 p-0" aria-label="Refresh analyses"><FiRefreshCw /></button>
        </div>

        {query.isLoading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 7 }).map((_, index) => <div key={index} className="clinical-skeleton h-14" />)}</div>
        ) : query.isError ? (
          <div className="p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h2 className="mt-3 font-extrabold">Unable to load analyses</h2><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4">Retry</button></div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center"><FiActivity className="mx-auto size-8 text-[hsl(var(--muted-foreground))]" /><h2 className="mt-3 font-extrabold">No matching analyses</h2><p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Adjust the search or monitoring filters.</p></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="clinical-table min-w-[82rem]">
                <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : <button type="button" onClick={header.column.getToggleSortingHandler()} disabled={!header.column.getCanSort()} className="inline-flex items-center gap-1.5 disabled:cursor-default">{flexRender(header.column.columnDef.header, header.getContext())}{header.column.getCanSort() ? <FiChevronDown className={`${header.column.getIsSorted() === "asc" ? "rotate-180" : ""} ${header.column.getIsSorted() ? "opacity-100" : "opacity-35"}`} /> : null}</button>}</th>)}</tr>)}</thead>
                <tbody>{table.getRowModel().rows.map((row) => <tr key={row.id}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t border-[hsl(var(--border))] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Showing {table.getRowModel().rows.length} of {filtered.length} matching analyses</p>
              <div className="flex items-center gap-2"><button type="button" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Previous page"><FiChevronLeft /></button><span className="px-2 text-xs font-extrabold">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span><button type="button" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Next page"><FiChevronRight /></button></div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
