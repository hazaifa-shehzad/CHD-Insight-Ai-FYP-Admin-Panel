"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FiAlertCircle,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
  FiMessageSquare,
  FiRefreshCw,
  FiSearch,
  FiStar,
  FiX,
} from "react-icons/fi";
import { toast } from "sonner";
import { z } from "zod";

type FeedbackStatus = "New" | "Reviewed" | "Resolved";
type FeedbackCategory = "Prediction" | "Explainability" | "Usability" | "Other";

type DoctorFeedback = {
  id: string;
  analysisId: string;
  doctor: string;
  category: FeedbackCategory;
  rating: number;
  comment: string;
  status: FeedbackStatus;
  adminNote: string;
  createdAt: string;
};

const demoFeedback: DoctorFeedback[] = [
  { id: "FDB-018", analysisId: "AN-2407-018", doctor: "Dr. Bilal Ahmed", category: "Prediction", rating: 4, comment: "The screening output was clinically useful and aligned with the initial specialist assessment.", status: "New", adminNote: "", createdAt: "2026-07-23T18:04:00+05:00" },
  { id: "FDB-014", analysisId: "AN-2407-014", doctor: "Dr. Bilal Ahmed", category: "Explainability", rating: 3, comment: "The clinical feature summary was clear, but the image explanation needs a more focused frame reference.", status: "Reviewed", adminNote: "Shared with the product team for the next explanation-view iteration.", createdAt: "2026-07-23T13:10:00+05:00" },
  { id: "FDB-013", analysisId: "AN-2407-013", doctor: "Dr. Ayesha Rahman", category: "Usability", rating: 5, comment: "The result view was easy to understand and the case flow was smooth.", status: "Resolved", adminNote: "No further action required.", createdAt: "2026-07-22T19:05:00+05:00" },
  { id: "FDB-011", analysisId: "AN-2407-011", doctor: "Dr. Maryam Shah", category: "Other", rating: 4, comment: "Please make processing status more visible while the case is queued.", status: "New", adminNote: "", createdAt: "2026-07-22T16:30:00+05:00" },
  { id: "FDB-009", analysisId: "AN-2407-009", doctor: "Dr. Ayesha Rahman", category: "Prediction", rating: 2, comment: "The result required additional specialist review because confidence was lower than expected.", status: "Reviewed", adminNote: "Recorded for model evaluation; the AI result itself was not changed.", createdAt: "2026-07-21T14:22:00+05:00" },
  { id: "FDB-008", analysisId: "AN-2407-008", doctor: "Dr. Sara Khan", category: "Explainability", rating: 4, comment: "The multimodal explanation helped connect the clinical indicators with the image result.", status: "Resolved", adminNote: "Closed after review.", createdAt: "2026-07-21T12:18:00+05:00" },
  { id: "FDB-006", analysisId: "AN-2407-006", doctor: "Dr. Bilal Ahmed", category: "Usability", rating: 3, comment: "Mobile spacing could be improved on the explanation cards.", status: "Reviewed", adminNote: "Added to responsive UI follow-up.", createdAt: "2026-07-20T17:41:00+05:00" },
];

const reviewSchema = z.object({
  status: z.enum(["New", "Reviewed", "Resolved"]),
  adminNote: z.string().trim().max(500, "Keep the internal note under 500 characters."),
});
type ReviewValues = z.infer<typeof reviewSchema>;

async function fetchFeedback(): Promise<DoctorFeedback[]> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  if (!apiBase) return new Promise((resolve) => window.setTimeout(() => resolve(demoFeedback), 380));
  const response = await axios.get<DoctorFeedback[]>(`${apiBase}/api/v1/admin/feedback`, { withCredentials: true });
  return response.data;
}

function statusClass(status: FeedbackStatus) {
  if (status === "Resolved") return "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]";
  if (status === "Reviewed") return "bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]";
  return "bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]";
}

export default function FeedbackPage() {
  const queryClient = useQueryClient();
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | FeedbackStatus>("all");
  const [category, setCategory] = useState<"all" | FeedbackCategory>("all");
  const [selected, setSelected] = useState<DoctorFeedback | null>(null);
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  const query = useQuery({ queryKey: ["doctor-feedback"], queryFn: fetchFeedback });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ReviewValues>({ resolver: zodResolver(reviewSchema), defaultValues: { status: "New", adminNote: "" } });

  useEffect(() => {
    if (selected) reset({ status: selected.status, adminNote: selected.adminNote });
  }, [reset, selected]);

  const mutation = useMutation({
    mutationFn: async (values: ReviewValues): Promise<DoctorFeedback> => {
      if (!selected) throw new Error("No feedback selected.");
      if (apiBase) {
        const response = await axios.patch<DoctorFeedback>(`${apiBase}/api/v1/admin/feedback/${selected.id}`, values, { withCredentials: true });
        return response.data;
      }
      return { ...selected, ...values };
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<DoctorFeedback[]>(["doctor-feedback"], (current = []) => current.map((item) => item.id === updated.id ? updated : item));
      toast.success("Feedback review saved.");
      setSelected(null);
    },
    onError: () => toast.error("Unable to save the feedback review."),
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter((item) => {
      const matchesSearch = !term || [item.id, item.analysisId, item.doctor, item.comment].some((value) => value.toLowerCase().includes(term));
      return matchesSearch && (status === "all" || item.status === status) && (category === "all" || item.category === category);
    });
  }, [category, query.data, search, status]);

  const columns = useMemo<ColumnDef<DoctorFeedback>[]>(() => [
    { accessorKey: "id", header: "Feedback", cell: ({ row }) => <div className="min-w-32"><p className="font-extrabold">{row.original.id}</p><Link href={`/analyses/${row.original.analysisId}`} className="text-xs font-bold text-[hsl(var(--primary))] hover:underline">{row.original.analysisId}</Link></div> },
    { accessorKey: "doctor", header: "Doctor", cell: ({ getValue }) => <span className="min-w-40 text-sm font-bold">{getValue<string>()}</span> },
    { accessorKey: "category", header: "Category", cell: ({ getValue }) => <span className="clinical-badge bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">{getValue<FeedbackCategory>()}</span> },
    { accessorKey: "rating", header: "Rating", cell: ({ getValue }) => <span className="inline-flex items-center gap-1 text-sm font-extrabold"><FiStar className="fill-current text-[hsl(var(--warning))]" />{getValue<number>()}/5</span> },
    { accessorKey: "comment", header: "Comment", cell: ({ getValue }) => <p className="line-clamp-2 min-w-72 max-w-md text-sm leading-5 text-[hsl(var(--muted-foreground))]">{getValue<string>()}</p> },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <span className={`clinical-badge ${statusClass(getValue<FeedbackStatus>())}`}>{getValue<FeedbackStatus>()}</span> },
    { accessorKey: "createdAt", header: "Submitted", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-[hsl(var(--muted-foreground))]">{new Date(getValue<string>()).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span> },
    { id: "view", header: "", enableSorting: false, cell: ({ row }) => <button type="button" onClick={() => setSelected(row.original)} className="clinical-button clinical-button-ghost size-9 min-h-9 p-0" aria-label={`Review ${row.original.id}`}><FiEye /></button> },
  ], []);

  const table = useReactTable({ data: filtered, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageIndex: 0, pageSize: 6 } } });
  useEffect(() => table.setPageIndex(0), [category, search, status, table]);

  return (
    <div className="mx-auto max-w-[100rem] space-y-6">
      <section><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">Clinical quality feedback</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Doctor feedback</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">Review clinician comments and track follow-up status without changing the underlying AI output.</p></section>

      <section className="grid gap-4 sm:grid-cols-3">{(["New", "Reviewed", "Resolved"] as FeedbackStatus[]).map((item) => <button key={item} type="button" onClick={() => setStatus(status === item ? "all" : item)} className={`clinical-card p-5 text-left transition hover:-translate-y-0.5 ${status === item ? "ring-2 ring-[hsl(var(--ring))]" : ""}`}><p className="text-2xl font-extrabold">{query.data?.filter((entry) => entry.status === item).length ?? 0}</p><p className="mt-1 text-xs font-bold text-[hsl(var(--muted-foreground))]">{item} feedback</p></button>)}</section>

      <section className="clinical-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[hsl(var(--border))] p-4 lg:flex-row lg:items-center"><div className="relative min-w-0 flex-1 lg:max-w-lg"><FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="clinical-input clinical-input-icon-start" placeholder="Search feedback, analysis, doctor, or comment" aria-label="Search feedback" /></div><select value={status} onChange={(event) => setStatus(event.target.value as "all" | FeedbackStatus)} className="clinical-input lg:w-44" aria-label="Filter feedback status"><option value="all">All statuses</option><option value="New">New</option><option value="Reviewed">Reviewed</option><option value="Resolved">Resolved</option></select><select value={category} onChange={(event) => setCategory(event.target.value as "all" | FeedbackCategory)} className="clinical-input lg:w-48" aria-label="Filter feedback category"><option value="all">All categories</option><option value="Prediction">Prediction</option><option value="Explainability">Explainability</option><option value="Usability">Usability</option><option value="Other">Other</option></select><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-secondary size-11 shrink-0 p-0" aria-label="Refresh feedback"><FiRefreshCw /></button></div>

        {query.isLoading ? <div className="space-y-3 p-5">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="clinical-skeleton h-16" />)}</div> : query.isError ? <div className="p-10 text-center"><FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" /><h2 className="mt-3 font-extrabold">Unable to load feedback</h2><button type="button" onClick={() => void query.refetch()} className="clinical-button clinical-button-primary mt-4">Retry</button></div> : filtered.length === 0 ? <div className="p-10 text-center"><FiMessageSquare className="mx-auto size-8 text-[hsl(var(--muted-foreground))]" /><h2 className="mt-3 font-extrabold">No matching feedback</h2><p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Adjust your search or filters.</p></div> : <><div className="overflow-x-auto"><table className="clinical-table min-w-[82rem]"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : <button type="button" onClick={header.column.getToggleSortingHandler()} disabled={!header.column.getCanSort()} className="inline-flex items-center gap-1.5 disabled:cursor-default">{flexRender(header.column.columnDef.header, header.getContext())}{header.column.getCanSort() ? <FiChevronDown className={`${header.column.getIsSorted() === "asc" ? "rotate-180" : ""} ${header.column.getIsSorted() ? "opacity-100" : "opacity-35"}`} /> : null}</button>}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.id}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table></div><div className="flex flex-col gap-3 border-t border-[hsl(var(--border))] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Showing {table.getRowModel().rows.length} of {filtered.length} matching entries</p><div className="flex items-center gap-2"><button type="button" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Previous page"><FiChevronLeft /></button><span className="px-2 text-xs font-extrabold">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span><button type="button" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Next page"><FiChevronRight /></button></div></div></>}
      </section>

      <Dialog.Root open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-[hsl(var(--overlay)/0.56)] backdrop-blur-sm" /><Dialog.Content className="clinical-card fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-0 shadow-2xl outline-none"><div className="flex items-start justify-between border-b border-[hsl(var(--border))] p-5 sm:p-6"><div><Dialog.Title className="text-xl font-extrabold">Review {selected?.id}</Dialog.Title><Dialog.Description className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Clinician feedback for {selected?.analysisId}</Dialog.Description></div><Dialog.Close asChild><button type="button" className="clinical-button clinical-button-ghost size-10 p-0" aria-label="Close feedback"><FiX /></button></Dialog.Close></div>{selected ? <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-5 p-5 sm:p-6"><div className="grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-[hsl(var(--muted)/0.56)] p-3"><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Doctor</p><p className="mt-1 text-sm font-extrabold">{selected.doctor}</p></div><div className="rounded-xl bg-[hsl(var(--muted)/0.56)] p-3"><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Category</p><p className="mt-1 text-sm font-extrabold">{selected.category}</p></div><div className="rounded-xl bg-[hsl(var(--muted)/0.56)] p-3"><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Rating</p><p className="mt-1 inline-flex items-center gap-1 text-sm font-extrabold"><FiStar className="fill-current text-[hsl(var(--warning))]" />{selected.rating}/5</p></div></div><div><p className="clinical-label">Doctor comment</p><blockquote className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--background)/0.64)] p-4 text-sm leading-6 text-[hsl(var(--muted-foreground))]">{selected.comment}</blockquote></div><div><label htmlFor="feedback-status" className="clinical-label">Review status</label><select id="feedback-status" className="clinical-input" {...register("status")}><option value="New">New</option><option value="Reviewed">Reviewed</option><option value="Resolved">Resolved</option></select></div><div><label htmlFor="admin-note" className="clinical-label">Internal admin note</label><textarea id="admin-note" rows={4} className="clinical-input min-h-28 py-3" placeholder="Record the follow-up without changing the AI result." {...register("adminNote")} />{errors.adminNote ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.adminNote.message}</p> : null}</div><div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><Dialog.Close asChild><button type="button" className="clinical-button clinical-button-secondary">Cancel</button></Dialog.Close><button type="submit" disabled={mutation.isPending} className="clinical-button clinical-button-primary">{mutation.isPending ? "Saving…" : "Save review"}</button></div></form> : null}</Dialog.Content></Dialog.Portal></Dialog.Root>
    </div>
  );
}
