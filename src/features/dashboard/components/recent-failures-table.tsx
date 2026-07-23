"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  type ColumnDef,
  useReactTable,
} from "@tanstack/react-table";
import { useMemo } from "react";
import {
  BiChevronLeft,
  BiChevronRight,
  BiErrorCircle,
  BiRefresh,
  BiShow,
} from "react-icons/bi";

import { cn } from "@/lib/utils";

import type { RecentFailure } from "../types/dashboard.types";

interface RecentFailuresTableProps {
  data: RecentFailure[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
  onSelectFailure?: (failure: RecentFailure) => void;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function RecentFailuresTable({
  data,
  isLoading = false,
  error,
  onRetry,
  className,
  onSelectFailure,
}: RecentFailuresTableProps) {
  const columns = useMemo<ColumnDef<RecentFailure>[]>(
    () => [
      {
        accessorKey: "caseReference",
        header: "Case",
        cell: ({ getValue }) => (
          <span className="font-medium text-foreground">{getValue<string>()}</span>
        ),
      },
      { accessorKey: "stage", header: "Stage" },
      {
        accessorKey: "reason",
        header: "Failure reason",
        cell: ({ getValue }) => (
          <span className="block max-w-sm truncate text-muted-foreground" title={getValue<string>()}>
            {getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: "failedAt",
        header: "Failed",
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatDate(getValue<string>())}
          </span>
        ),
      },
      {
        accessorKey: "retryable",
        header: "Classification",
        cell: ({ getValue }) => (
          <span
            className={cn(
              "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
              getValue<boolean>()
                ? "bg-secondary text-secondary-foreground"
                : "bg-destructive/10 text-destructive",
            )}
          >
            {getValue<boolean>() ? "Recoverable" : "Needs review"}
          </span>
        ),
      },
      ...(onSelectFailure
        ? [
          {
            id: "actions",
            header: () => <span className="sr-only">Actions</span>,
            cell: ({ row }: { row: { original: RecentFailure; }; }) => (
              <button
                type="button"
                onClick={() => onSelectFailure(row.original)}
                className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`View failure for ${row.original.caseReference}`}
              >
                <BiShow className="size-5" />
              </button>
            ),
          } satisfies ColumnDef<RecentFailure>,
        ]
        : []),
    ],
    [onSelectFailure],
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
      aria-labelledby="recent-failures-title"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="recent-failures-title" className="font-semibold text-card-foreground">
          Recent analysis failures
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitoring-only view of failed processing attempts.
        </p>
      </div>

      {error ? (
        <div className="m-5 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center" role="alert">
          <p className="font-semibold text-foreground">Unable to load recent failures</p>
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
              <BiErrorCircle className="size-9 text-muted-foreground" />
              <p className="mt-3 font-medium text-foreground">No recent failures</p>
              <p className="mt-1 text-sm text-muted-foreground">
                No failed analyses were reported in this period.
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

export default RecentFailuresTable;
