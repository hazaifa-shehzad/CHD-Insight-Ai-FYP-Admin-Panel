"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  flexRender,
  getCoreRowModel,
  type ColumnDef,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useEffect, useMemo, useState } from "react";
import {
  BiChevronLeft,
  BiChevronRight,
  BiDotsVerticalRounded,
  BiEdit,
  BiGroup,
  BiPlus,
  BiRefresh,
  BiSearch,
  BiShow,
  BiSortAlt2,
  BiUserX,
} from "react-icons/bi";

import { cn } from "@/lib/utils";

import type {
  ManagedUser,
  UserFilters,
  UserRole,
  UserSortField,
  UserStatus,
} from "../types/user.types";

interface UsersTableProps {
  data: ManagedUser[];
  total: number;
  filters: UserFilters;
  onFiltersChange: (filters: UserFilters) => void;
  onCreateUser: () => void;
  onViewUser: (user: ManagedUser) => void;
  onEditUser: (user: ManagedUser) => void;
  onStatusChange: (user: ManagedUser, status: UserStatus) => void;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super admin",
  admin: "Admin",
  doctor: "Doctor",
};

const statusLabels: Record<UserStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  suspended: "Suspended",
  pending: "Pending",
};

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function StatusBadge({ status }: { status: UserStatus; }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        status === "suspended" && "bg-destructive/10 text-destructive",
        status === "active" && "bg-primary/10 text-primary",
        status === "inactive" && "bg-muted text-muted-foreground",
        status === "pending" && "bg-secondary text-secondary-foreground",
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

export function UsersTable({
  data,
  total,
  filters,
  onFiltersChange,
  onCreateUser,
  onViewUser,
  onEditUser,
  onStatusChange,
  isLoading = false,
  error,
  onRetry,
  className,
}: UsersTableProps) {
  const [search, setSearch] = useState(filters.search ?? "");

  useEffect(() => {
    setSearch(filters.search ?? "");
  }, [filters.search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const normalized = search.trim();
      if (normalized !== (filters.search ?? "")) {
        onFiltersChange({ ...filters, page: 1, search: normalized || undefined });
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [filters, onFiltersChange, search]);

  const sorting = useMemo<SortingState>(
    () =>
      filters.sortBy
        ? [
          {
            id: filters.sortBy,
            desc: filters.sortDirection === "desc",
          },
        ]
        : [],
    [filters.sortBy, filters.sortDirection],
  );

  const columns = useMemo<ColumnDef<ManagedUser>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "User",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {row.original.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={row.original.avatarUrl}
                alt=""
                className="size-9 rounded-xl object-cover"
              />
            ) : (
              <div className="grid size-9 place-items-center rounded-xl bg-primary/10 text-xs font-semibold text-primary">
                {row.original.fullName
                  .split(" ")
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{row.original.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ getValue }) => roleLabels[getValue<UserRole>()],
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => <StatusBadge status={getValue<UserStatus>()} />,
      },
      {
        id: "activity",
        header: "Activity",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="text-sm">
            <p className="text-foreground">{row.original.casesCount.toLocaleString()} cases</p>
            <p className="text-xs text-muted-foreground">
              {row.original.analysesCount.toLocaleString()} analyses
            </p>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap text-muted-foreground">
            {formatDate(getValue<string>())}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                className="grid size-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Open actions for ${row.original.fullName}`}
              >
                <BiDotsVerticalRounded className="size-5" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={6}
                className="z-50 min-w-48 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
              >
                <DropdownMenu.Item
                  onSelect={() => onViewUser(row.original)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none transition focus:bg-accent focus:text-accent-foreground"
                >
                  <BiShow className="size-4" />
                  View details
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  onSelect={() => onEditUser(row.original)}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none transition focus:bg-accent focus:text-accent-foreground"
                >
                  <BiEdit className="size-4" />
                  Edit user
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="my-1 h-px bg-border" />
                {row.original.status === "suspended" ? (
                  <DropdownMenu.Item
                    onSelect={() => onStatusChange(row.original, "active")}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none transition focus:bg-accent focus:text-accent-foreground"
                  >
                    <BiRefresh className="size-4" />
                    Restore access
                  </DropdownMenu.Item>
                ) : (
                  <DropdownMenu.Item
                    onSelect={() => onStatusChange(row.original, "suspended")}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive outline-none transition focus:bg-destructive/10"
                  >
                    <BiUserX className="size-4" />
                    Suspend access
                  </DropdownMenu.Item>
                )}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        ),
      },
    ],
    [onEditUser, onStatusChange, onViewUser],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    manualPagination: true,
    manualSorting: true,
    pageCount: Math.max(1, Math.ceil(total / filters.pageSize)),
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      const first = next[0];
      onFiltersChange({
        ...filters,
        page: 1,
        sortBy: (first?.id as UserSortField | undefined) ?? "createdAt",
        sortDirection: first?.desc ? "desc" : "asc",
      });
    },
  });

  const pageCount = Math.max(1, Math.ceil(total / filters.pageSize));
  const startItem = total === 0 ? 0 : (filters.page - 1) * filters.pageSize + 1;
  const endItem = Math.min(filters.page * filters.pageSize, total);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
      aria-labelledby="users-table-title"
    >
      <div className="flex flex-col gap-4 border-b border-border p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="users-table-title" className="font-semibold text-card-foreground">
            Users and roles
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage admin and doctor account access.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateUser}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BiPlus className="size-5" />
          Add user
        </button>
      </div>

      <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1fr)_180px_180px]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <BiSearch className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users"
            className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </div>
        <select
          value={filters.role ?? "all"}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              page: 1,
              role: event.target.value as UserRole | "all",
            })
          }
          aria-label="Filter by role"
          className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="all">All roles</option>
          <option value="super_admin">Super admins</option>
          <option value="admin">Admins</option>
          <option value="doctor">Doctors</option>
        </select>
        <select
          value={filters.status ?? "all"}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              page: 1,
              status: event.target.value as UserStatus | "all",
            })
          }
          aria-label="Filter by account status"
          className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {error ? (
        <div className="m-5 rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-center">
          <p className="font-semibold text-foreground">Unable to load users</p>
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
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="px-5 py-3 font-semibold">
                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <BiSortAlt2 className="size-4" />
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading
                  ? Array.from({ length: filters.pageSize }, (_, index) => (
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
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <BiGroup className="size-10 text-muted-foreground" />
              <p className="mt-3 font-medium text-foreground">No users found</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Adjust the filters or add a new admin or doctor account.
              </p>
            </div>
          ) : null}
        </>
      )}

      {!error && total > 0 ? (
        <div className="flex flex-col gap-3 border-t border-border px-5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-muted-foreground">
            <span>
              Showing {startItem}–{endItem} of {total.toLocaleString()}
            </span>
            <label className="flex items-center gap-2">
              <span className="sr-only">Rows per page</span>
              <select
                value={filters.pageSize}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    page: 1,
                    pageSize: Number(event.target.value),
                  })
                }
                className="h-8 rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {[10, 20, 50].map((size) => (
                  <option key={size} value={size}>
                    {size} rows
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => onFiltersChange({ ...filters, page: filters.page - 1 })}
              disabled={filters.page <= 1 || isLoading}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Previous page"
            >
              <BiChevronLeft className="size-5" />
            </button>
            <span className="min-w-24 text-center text-muted-foreground">
              Page {filters.page} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => onFiltersChange({ ...filters, page: filters.page + 1 })}
              disabled={filters.page >= pageCount || isLoading}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Next page"
            >
              <BiChevronRight className="size-5" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default UsersTable;
