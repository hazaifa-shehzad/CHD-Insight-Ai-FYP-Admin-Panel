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
  FiAlertCircle,
  FiArrowRight,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiFileText,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import { CaseStatus, type MonitoredCase } from "@/domain/admin-contracts";
import { apiClient } from "@/lib/api/api-client";

function statusClass(status: CaseStatus) {
  if (status === CaseStatus.COMPLETED) return "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]";
  if (status === CaseStatus.FAILED) return "bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]";
  if (status === CaseStatus.PROCESSING) return "bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]";
  return "bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]";
}

async function fetchCases(): Promise<MonitoredCase[]> {
  const response = await apiClient.get<MonitoredCase[]>("/admin/cases");
  return response.data;
}

export default function CasesPage() {
  const [sorting, setSorting] = useState<SortingState>([{ id: "submittedAt", desc: true }]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | CaseStatus>("all");
  const query = useQuery({ queryKey: ["admin-cases"], queryFn: fetchCases });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((item) => {
      const matchesSearch = !term || [item.id, item.submittedBy.fullName, item.submittedBy.organization].some((value) => value.toLowerCase().includes(term));
      return matchesSearch && (status === "all" || item.status === status);
    });
  }, [query.data, search, status]);

  const columns = useMemo<ColumnDef<MonitoredCase>[]>(() => [
    { accessorKey: "id", header: "Case ID", cell: ({ row }) => <Link href={`/cases/${row.original.id}`} className="font-extrabold text-[hsl(var(--primary))] hover:underline">{row.original.id}</Link> },
    { id: "submittedBy", header: "Submitted by", cell: ({ row }) => <div className="min-w-52"><p className="text-sm font-extrabold">{row.original.submittedBy.fullName}</p><p className="text-xs text-[hsl(var(--muted-foreground))]">{row.original.submittedBy.organization}</p></div> },
    { id: "inputs", header: "Inputs", cell: ({ row }) => <span className="text-sm text-[hsl(var(--muted-foreground))]">Ultrasound + clinical</span> },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <span className={`clinical-badge ${statusClass(getValue<CaseStatus>())}`}><span className="size-1.5 rounded-full bg-current" />{getValue<CaseStatus>().replaceAll("_", " ")}</span> },
    { accessorKey: "submittedAt", header: "Submitted", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-[hsl(var(--muted-foreground))]">{new Date(getValue<string>()).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span> },
    { id: "view", header: "", enableSorting: false, cell: ({ row }) => <Link href={`/cases/${row.original.id}`} className="clinical-button clinical-button-ghost size-9 min-h-9 p-0" aria-label={`View ${row.original.id}`}><FiArrowRight aria-hidden="true" /></Link> },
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

  useEffect(() => table.setPageIndex(0), [search, status, table]);

  return (
    <div className="mx-auto max-w-[100rem] space-y-6">
      <section>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">Clinical workflow oversight</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Case monitoring</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">Track case intake and processing status. Clinical inputs and AI results remain read-only for administrators.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Object.values(CaseStatus).map((item) => (
          <button key={item} type="button" onClick={() => setStatus(status === item ? "all" : item)} className={`clinical-card p-4 text-left transition hover:-translate-y-0.5 ${status === item ? "ring-2 ring-[hsl(var(--ring))]" : ""}`}>
            <p className="text-2xl font-extrabold">{query.data?.filter((entry) => entry.status === item).length ?? 0}</p>
            <p className="mt-1 text-xs font-bold text-[hsl(var(--muted-foreground))]">{item}</p>
          </button>
        ))}
      </section>

      <section className="clinical-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[hsl(var(--border))] p-4 md:flex-row md:items-center">
          <div className="relative flex-1 md:max-w-lg">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="clinical-input clinical-input-icon-start" placeholder="Search case, patient code, doctor, or organization" aria-label="Search cases" />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value as "all" | CaseStatus)} className="clinical-input md:w-48" aria-label="Filter case status">
            <option value="all">All statuses</option>
            {Object.values(CaseStatus).map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}
          </select>
          <button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-secondary size-11 shrink-0 p-0" aria-label="Refresh cases"><FiRefreshCw aria-hidden="true" /></button>
        </div>

        {query.isLoading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 7 }).map((_, index) => <div key={index} className="clinical-skeleton h-14" />)}</div>
        ) : query.isError ? (
          <div className="p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h2 className="mt-3 font-extrabold">Unable to load cases</h2><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4">Retry</button></div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center"><FiFileText className="mx-auto size-8 text-[hsl(var(--muted-foreground))]" /><h2 className="mt-3 font-extrabold">No matching cases</h2><p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Adjust your search or status filter.</p></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="clinical-table min-w-[72rem]">
                <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : <button type="button" onClick={header.column.getToggleSortingHandler()} disabled={!header.column.getCanSort()} className="inline-flex items-center gap-1.5 disabled:cursor-default">{flexRender(header.column.columnDef.header, header.getContext())}{header.column.getCanSort() ? <FiChevronDown className={`${header.column.getIsSorted() === "asc" ? "rotate-180" : ""} ${header.column.getIsSorted() ? "opacity-100" : "opacity-35"}`} /> : null}</button>}</th>)}</tr>)}</thead>
                <tbody>{table.getRowModel().rows.map((row) => <tr key={row.id}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t border-[hsl(var(--border))] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Showing {table.getRowModel().rows.length} of {filtered.length} matching cases</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Previous page"><FiChevronLeft /></button>
                <span className="px-2 text-xs font-extrabold">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span>
                <button type="button" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Next page"><FiChevronRight /></button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
