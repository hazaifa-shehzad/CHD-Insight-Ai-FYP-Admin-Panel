"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type Row,
  type SortingState,
} from "@tanstack/react-table";
import { FiChevronDown, FiChevronUp, FiSearch } from "react-icons/fi";

import { EmptyState, type EmptyStateProps } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button, cn } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface DataTableProps<TData, TValue> {
  columns: Array<ColumnDef<TData, TValue>>;
  data: TData[];
  isLoading?: boolean;
  error?: Error | string | null;
  onRetry?: () => void;
  isRetrying?: boolean;
  searchColumn?: string;
  searchPlaceholder?: string;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  emptyState?: Omit<EmptyStateProps, "className">;
  toolbar?: React.ReactNode;
  getRowId?: (originalRow: TData, index: number) => string;
  onRowClick?: (row: Row<TData>) => void;
  className?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  error,
  onRetry,
  isRetrying = false,
  searchColumn,
  searchPlaceholder = "Search records...",
  initialPageSize = 10,
  pageSizeOptions = [10, 20, 50],
  emptyState,
  toolbar,
  getRowId,
  onRowClick,
  className,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: initialPageSize,
      },
    },
    getRowId,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  React.useEffect(() => {
    table.setPageIndex(0);
  }, [columnFilters, globalFilter, table]);

  if (isLoading) {
    return (
      <TableSkeleton
        columns={Math.max(columns.length, 1)}
        rows={Math.min(initialPageSize, 8)}
      />
    );
  }

  if (error) {
    return (
      <ErrorState
        description={typeof error === "string" ? error : error.message}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    );
  }

  const rows = table.getRowModel().rows;
  const filteredRows = table.getFilteredRowModel().rows;
  const selectedColumn = searchColumn
    ? table.getColumn(searchColumn)
    : undefined;
  const searchValue = selectedColumn
    ? String(selectedColumn.getFilterValue() ?? "")
    : globalFilter;

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <FiSearch
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={searchValue}
            className="pl-9"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            onChange={(event) => {
              const value = event.target.value;
              if (selectedColumn) {
                selectedColumn.setFilterValue(value);
              } else {
                setGlobalFilter(value);
              }
            }}
          />
        </div>
        {toolbar ? (
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
        ) : null}
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          title={emptyState?.title ?? "No records found"}
          description={
            emptyState?.description ??
            (searchValue
              ? "Try adjusting your search or filters."
              : "There is no data to display yet.")
          }
          icon={emptyState?.icon}
          action={emptyState?.action}
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const canSort = header.column.getCanSort();
                      const sortDirection = header.column.getIsSorted();

                      return (
                        <TableHead key={header.id} colSpan={header.colSpan}>
                          {header.isPlaceholder ? null : canSort ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="-ml-3 h-8 px-3 text-xs uppercase tracking-wide text-muted-foreground"
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                              {sortDirection === "asc" ? (
                                <FiChevronUp aria-hidden="true" />
                              ) : sortDirection === "desc" ? (
                                <FiChevronDown aria-hidden="true" />
                              ) : null}
                            </Button>
                          ) : (
                            flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )
                          )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow
                    key={row.id}
                    tabIndex={onRowClick ? 0 : undefined}
                    className={onRowClick ? "cursor-pointer" : undefined}
                    onClick={() => onRowClick?.(row)}
                    onKeyDown={(event) => {
                      if (
                        onRowClick &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        onRowClick(row);
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Rows per page</span>
              <Select
                value={String(table.getState().pagination.pageSize)}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger className="h-9 w-20" aria-label="Rows per page">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="hidden md:inline">
                {filteredRows.length} total
              </span>
            </div>

            <Pagination
              page={table.getState().pagination.pageIndex + 1}
              pageCount={Math.max(table.getPageCount(), 1)}
              onPageChange={(page) => table.setPageIndex(page - 1)}
            />
          </div>
        </>
      )}
    </div>
  );
}
