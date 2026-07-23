"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  type ColumnDef,
  useReactTable,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { BiChevronLeft, BiChevronRight, BiFolderOpen, BiRefresh, BiShow } from "react-icons/bi";

import { cn } from "@/lib/utils";

import type {
  ClinicalOutcome,
  RecentCase,
  RecentCaseStatus,
} from "../types/dashboard.types";

interface RecentCasesTableProps {
  data: RecentCase[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
  onSelectCase?: (caseItem: RecentCase) => void;
}

const statusLabels: Record<RecentCaseStatus, string> = {
  submitted: "Submitted",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

const outcomeLabels: Record<ClinicalOutcome, string> = {
  chd: "CHD",
  non_chd: "Non-CHD",
  inconclusive: "Inconclusive",
};

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function StatusBadge({ status }: { status: RecentCaseStatus; }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        status === "failed" && "bg-destructive/10 text-destructive",
        status === "completed" && "bg-primary/10 text-primary",
        status === "processing" && "bg-accent text-accent-foreground",
        status === "submitted" && "bg-secondary text-secondary-foreground",
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

export function RecentCasesTable({
  data,
  isLoading = false,
  error,
  onRetry,
  className,
  onSelectCase,
}: RecentCasesTableProps) {
  const columns = useMemo<ColumnDef<RecentCase>[]>(
    () => [
      {
        accessorKey: "caseReference",
        header: "Case",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-foreground">{row.original.caseReference}</p>
            <p className="text-xs text-muted-foreground">
              Patient {row.original.patientReference}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "submittedBy",
        header: "Submitted by",
      },
      {
        accessorKey: "submittedAt",
        header: "Submitted",
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatDate(getValue<string>())}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => <StatusBadge status={getValue<RecentCaseStatus>()} />,
      },
      {
        accessorKey: "outcome",
        header: "Outcome",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {row.original.outcome ? outcomeLabels[row.original.outcome] : "Pending"}
            {typeof row.original.confidence === "number"
              ? ` · ${(row.original.confidence * 100).toFixed(1)}%`
              : ""}
          </span>
        ),
      },
      ...(onSelectCase
        ? [
          {
            id: "actions",
            header: () => <span className="sr-only">Actions</span>,
            cell: ({ row }: { row: { original: RecentCase; }; }) => (
              <button
                type="button"
                onClick={() => onSelectCase(row.original)}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`View ${row.original.caseReference}`}
              >
                <BiShow className="size-5" />
              </button>
            ),
          } satisfies ColumnDef<RecentCase>,
        ]
        : []),
    ],
    [onSelectCase],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
      aria-labelledby="recent-cases-title"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="recent-cases-title" className="font-semibold text-card-foreground">
          Recent cases
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Latest case submissions and read-only outcomes.
        </p>
      </div>

      {error ? (
        <div className="m-5 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center" role="alert">
          <p className="font-semibold text-foreground">Unable to load recent cases</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <BiRefresh className="size-4" />
              Try again
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="px-5 py-3 font-semibold">
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading
                  ? Array.from({ length: 5 }, (_, index) => (
                    <tr key={index}>
                      {columns.map((_, columnIndex) => (
                        <td key={columnIndex} className="px-5 py-4">
                          <div className="h-4 animate-pulse rounded bg-muted" />
                        </td>
                      ))}
                    </tr>
                  ))
                  : table.getRowModel().rows.map((row) => (
                    <tr key={row.id} className="transition hover:bg-muted/35">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-5 py-4 align-middle">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {!isLoading && data.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <BiFolderOpen className="size-9 text-muted-foreground" />
              <p className="mt-3 font-medium text-foreground">No recent cases</p>
              <p className="mt-1 text-sm text-muted-foreground">
                New case submissions will appear here.
              </p>
            </div>
          ) : null}

          {!isLoading && data.length > 0 ? (
            <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-3 text-sm">
              <span className="text-muted-foreground">
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-border transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Previous page"
                >
                  <BiChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-border transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Next page"
                >
                  <BiChevronRight className="size-5" />
                </button>
              </div>
            </div>
          ) : null}

        </>
      )}
    </section>
  );
}

export default RecentCasesTable;
