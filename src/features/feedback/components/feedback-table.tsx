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
  HiOutlineChatBubbleLeftRight,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineEye,
  HiOutlineMagnifyingGlass,
  HiOutlineStar,
} from "react-icons/hi2";

import { FeedbackDetailsDrawer } from "@/features/feedback/components/feedback-details-drawer";
import { useFeedback } from "@/features/feedback/hooks/use-feedback";
import type {
  DoctorFeedbackListItem,
  FeedbackCategory,
  FeedbackStatus,
} from "@/features/feedback/types/feedback.types";

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

const formatLabel = (value: string) =>
  value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());

const statusClasses: Record<FeedbackStatus, string> = {
  new: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  reviewed:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  resolved:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
};

function TableSkeleton() {
  return (
    <div className="space-y-3 p-5" aria-label="Loading feedback" aria-busy="true">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="grid grid-cols-6 gap-4">
          {Array.from({ length: 6 }, (_, cellIndex) => (
            <div key={cellIndex} className="h-10 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function FeedbackTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<FeedbackStatus | "all">("all");
  const [category, setCategory] = useState<FeedbackCategory | "all">("all");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | "all">("all");
  const [selectedFeedbackId, setSelectedFeedbackId] = useState<string | null>(null);
  const deferredSearch = useDeferredValue(search.trim());

  useEffect(() => {
    setPage(1);
  }, [deferredSearch, status, category, rating, pageSize]);

  const feedbackQuery = useFeedback({
    page,
    pageSize,
    search: deferredSearch || undefined,
    status,
    category,
    rating,
    sortBy: "submittedAt",
    sortOrder: "desc",
  });

  const columns = useMemo<ColumnDef<DoctorFeedbackListItem>[]>(
    () => [
      {
        accessorKey: "referenceCode",
        header: "Feedback",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-foreground">{row.original.referenceCode}</p>
            <p className="mt-0.5 max-w-56 truncate text-xs text-muted-foreground">
              {row.original.summary}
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
        accessorKey: "category",
        header: "Category",
        cell: ({ getValue }) => (
          <span className="text-sm text-foreground">{formatLabel(getValue<string>())}</span>
        ),
      },
      {
        accessorKey: "rating",
        header: "Rating",
        cell: ({ getValue }) => {
          const value = getValue<number>();
          return (
            <div className="flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
              <HiOutlineStar className="size-4 fill-current text-amber-500" />
              <span className="text-sm font-medium text-foreground">{value}/5</span>
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => {
          const value = getValue<FeedbackStatus>();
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
        accessorKey: "submittedAt",
        header: "Submitted",
        cell: ({ getValue }) => (
          <time className="whitespace-nowrap text-sm text-muted-foreground">
            {dateFormatter.format(new Date(getValue<string>()))}
          </time>
        ),
      },
      {
        id: "action",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setSelectedFeedbackId(row.original.id)}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`View feedback ${row.original.referenceCode}`}
            >
              <HiOutlineEye className="size-4" />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: feedbackQuery.data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: feedbackQuery.data?.totalPages ?? 0,
  });

  const totalPages = Math.max(feedbackQuery.data?.totalPages ?? 1, 1);
  const total = feedbackQuery.data?.total ?? 0;
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

  return (
    <>
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
      >
        <div className="border-b border-border p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-semibold text-foreground">Doctor feedback</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Review structured feedback on predictions, explainability, and workflow.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 xl:flex">
              <label className="relative sm:col-span-2 xl:w-64">
                <span className="sr-only">Search feedback</span>
                <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search feedback or doctor"
                  className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label>
                <span className="sr-only">Filter by status</span>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as FeedbackStatus | "all")}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="all">All statuses</option>
                  <option value="new">New</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="resolved">Resolved</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by category</span>
                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as FeedbackCategory | "all")
                  }
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="all">All categories</option>
                  <option value="prediction-quality">Prediction quality</option>
                  <option value="explainability">Explainability</option>
                  <option value="usability">Usability</option>
                  <option value="workflow">Workflow</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Filter by rating</span>
                <select
                  value={rating}
                  onChange={(event) => {
                    const value = event.target.value;
                    setRating(value === "all" ? "all" : (Number(value) as 1 | 2 | 3 | 4 | 5));
                  }}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="all">All ratings</option>
                  <option value="5">5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                  <option value="2">2 stars</option>
                  <option value="1">1 star</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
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
            {!feedbackQuery.isLoading && !feedbackQuery.isError ? (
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

        {feedbackQuery.isLoading ? <TableSkeleton /> : null}

        {feedbackQuery.isError ? (
          <div className="border-t border-border p-10 text-center">
            <p className="font-medium text-foreground">Unable to load feedback</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check the API connection and try again.
            </p>
            <button
              type="button"
              onClick={() => void feedbackQuery.refetch()}
              className="mt-4 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </button>
          </div>
        ) : null}

        {!feedbackQuery.isLoading &&
        !feedbackQuery.isError &&
        table.getRowModel().rows.length === 0 ? (
          <div className="border-t border-border p-12 text-center">
            <HiOutlineChatBubbleLeftRight className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 font-medium text-foreground">No feedback found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Adjust the search or filters to view other feedback.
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
              disabled={page <= 1 || feedbackQuery.isFetching}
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
              disabled={page >= totalPages || feedbackQuery.isFetching}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border bg-background text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Next page"
            >
              <HiOutlineChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </motion.section>

      <FeedbackDetailsDrawer
        feedbackId={selectedFeedbackId}
        open={Boolean(selectedFeedbackId)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setSelectedFeedbackId(null);
        }}
      />
    </>
  );
}
