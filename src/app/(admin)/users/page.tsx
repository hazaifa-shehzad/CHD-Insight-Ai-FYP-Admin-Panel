"use client";

import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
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
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FiAlertCircle,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiMoreHorizontal,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiUserCheck,
  FiUserX,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { toast } from "sonner";
import { z } from "zod";
import { apiClient } from "@/lib/api/api-client";
import type { AdminUser as SharedAdminUser } from "@/domain/admin-contracts";

type UserRole = "Admin" | "Doctor";
type UserStatus = "Active" | "Pending" | "Suspended";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  organization: string;
  lastActive: string;
  createdAt: string;
};

const demoUsers: AdminUser[] = [
  { id: "USR-001", name: "Dr. Ayesha Rahman", email: "ayesha.rahman@hospital.org", role: "Doctor", status: "Active", organization: "Islamabad Clinical Centre", lastActive: "12 minutes ago", createdAt: "2026-06-11" },
  { id: "USR-002", name: "Muhammad Hammad", email: "hammad@chdinsight.ai", role: "Admin", status: "Active", organization: "CHD Insight AI", lastActive: "36 minutes ago", createdAt: "2026-05-23" },
  { id: "USR-003", name: "Dr. Sara Khan", email: "sara.khan@careclinic.pk", role: "Doctor", status: "Pending", organization: "Care Clinic", lastActive: "Never", createdAt: "2026-07-22" },
  { id: "USR-004", name: "Clinical Administrator", email: "admin@chdinsight.ai", role: "Admin", status: "Active", organization: "CHD Insight AI", lastActive: "Now", createdAt: "2026-04-09" },
  { id: "USR-005", name: "Dr. Hamza Ali", email: "hamza.ali@heartcare.org", role: "Doctor", status: "Suspended", organization: "Heart Care Institute", lastActive: "9 days ago", createdAt: "2026-04-28" },
  { id: "USR-006", name: "Nida Fatima", email: "nida@chdinsight.ai", role: "Admin", status: "Active", organization: "CHD Insight AI", lastActive: "3 hours ago", createdAt: "2026-06-03" },
  { id: "USR-007", name: "Dr. Bilal Ahmed", email: "bilal.ahmed@medical.pk", role: "Doctor", status: "Active", organization: "Capital Medical Centre", lastActive: "Yesterday", createdAt: "2026-05-17" },
  { id: "USR-008", name: "Dr. Maryam Shah", email: "maryam.shah@clinic.pk", role: "Doctor", status: "Pending", organization: "Prenatal Diagnostics", lastActive: "Never", createdAt: "2026-07-21" },
];

const DEMO_USERS_STORAGE_KEY = "chd-admin-demo-users";

const toDisplayUser = (user: SharedAdminUser): AdminUser => ({
  id: user.id, name: user.fullName, email: user.email,
  role: user.role === "DOCTOR" ? "Doctor" : "Admin",
  status: user.status[0] + user.status.slice(1).toLowerCase() as UserStatus,
  organization: user.organization, lastActive: user.lastActiveAt ? new Date(user.lastActiveAt).toLocaleString() : "Never", createdAt: user.createdAt,
});

function readDemoUsers(): AdminUser[] {
  const stored = window.localStorage.getItem(DEMO_USERS_STORAGE_KEY);

  if (stored) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed as AdminUser[];
      }
    } catch {
      // Replace corrupted demo data with a fresh seed below.
    }
  }

  const seededUsers = demoUsers.map((user) => ({ ...user }));
  window.localStorage.setItem(
    DEMO_USERS_STORAGE_KEY,
    JSON.stringify(seededUsers),
  );
  return seededUsers;
}

function writeDemoUsers(users: AdminUser[]) {
  window.localStorage.setItem(DEMO_USERS_STORAGE_KEY, JSON.stringify(users));
}

function updateDemoUsers(
  updater: (current: AdminUser[]) => AdminUser[],
): AdminUser[] {
  const updated = updater(readDemoUsers());
  writeDemoUsers(updated);
  return updated;
}

const userSchema = z.object({
  name: z.string().trim().min(3, "Enter the user’s full name."),
  email: z.string().trim().email("Enter a valid email address."),
  role: z.enum(["Admin", "Doctor"]),
  status: z.enum(["Active", "Pending", "Suspended"]),
  organization: z.string().trim().min(2, "Enter an organization."),
});

type UserFormValues = z.infer<typeof userSchema>;

type UserDialogProps = {
  open: boolean;
  user: AdminUser | null;
  onOpenChange: (open: boolean) => void;
  onSave: (values: UserFormValues) => Promise<void>;
  saving: boolean;
};

function statusClass(status: UserStatus) {
  if (status === "Active") return "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]";
  if (status === "Pending") return "bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]";
  return "bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]";
}

async function fetchUsers(): Promise<AdminUser[]> {
  const response = await apiClient.get<SharedAdminUser[]>("/admin/users");
  return response.data.map(toDisplayUser);
}

function UserDialog({ open, user, onOpenChange, onSave, saving }: UserDialogProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "Doctor",
      status: "Pending",
      organization: "",
    },
  });

  useEffect(() => {
    reset(user ? {
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      organization: user.organization,
    } : {
      name: "",
      email: "",
      role: "Doctor",
      status: "Pending",
      organization: "",
    });
  }, [reset, user, open]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[hsl(var(--overlay)/0.56)] backdrop-blur-sm" />
        <Dialog.Content className="clinical-card fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-0 shadow-2xl outline-none">
          <div className="flex items-start justify-between border-b border-[hsl(var(--border))] p-5 sm:p-6">
            <div>
              <Dialog.Title className="text-xl font-extrabold">{user ? "Edit user" : "Add user"}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                {user ? "Update account details and access role." : "Create a backend-ready administrator or doctor account."}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button type="button" className="clinical-button clinical-button-ghost size-10 p-0" aria-label="Close user form">
                <FiX aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSave)} className="space-y-5 p-5 sm:p-6" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="user-name" className="clinical-label">Full name</label>
                <input id="user-name" className="clinical-input" placeholder="Dr. Full Name" aria-invalid={Boolean(errors.name)} {...register("name")} />
                {errors.name ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.name.message}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="user-email" className="clinical-label">Email address</label>
                <input id="user-email" type="email" className="clinical-input" placeholder="name@organization.org" aria-invalid={Boolean(errors.email)} {...register("email")} />
                {errors.email ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.email.message}</p> : null}
              </div>
              <div>
                <label htmlFor="user-role" className="clinical-label">Role</label>
                <select id="user-role" className="clinical-input" {...register("role")}>
                  <option value="Doctor">Doctor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div>
                <label htmlFor="user-status" className="clinical-label">Status</label>
                <select id="user-status" className="clinical-input" {...register("status")}>
                  <option value="Pending">Pending</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="user-organization" className="clinical-label">Organization</label>
                <input id="user-organization" className="clinical-input" placeholder="Hospital or CHD Insight AI" aria-invalid={Boolean(errors.organization)} {...register("organization")} />
                {errors.organization ? <p className="mt-1.5 text-xs font-semibold text-[hsl(var(--destructive))]">{errors.organization.message}</p> : null}
              </div>
            </div>

            <div className="rounded-xl bg-[hsl(var(--muted)/0.58)] p-3 text-xs leading-5 text-[hsl(var(--muted-foreground))]">
              Role permissions are enforced by the backend. This form does not grant access to change AI predictions, confidence scores, CHD classes, or explainability outputs.
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <button type="button" className="clinical-button clinical-button-secondary">Cancel</button>
              </Dialog.Close>
              <button type="submit" disabled={saving} className="clinical-button clinical-button-primary">
                {saving ? "Saving…" : user ? "Save changes" : "Create user"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function UsersPage() {
  const queryClient = useQueryClient();
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const usersQuery = useQuery({ queryKey: ["admin-users"], queryFn: fetchUsers });

  const saveMutation = useMutation({
    mutationFn: async ({ values, user }: { values: UserFormValues; user: AdminUser | null }): Promise<AdminUser> => {
      if (!user) {
        const response = await apiClient.post<SharedAdminUser>("/admin/users", { fullName: values.name, email: values.email, role: values.role === "Doctor" ? "DOCTOR" : "ADMIN", organization: values.organization, status: values.status.toUpperCase() as SharedAdminUser["status"] });
        return toDisplayUser(response.data);
      }
      const saved = {
        id: user?.id ?? `USR-${String(Date.now()).slice(-5)}`,
        ...values,
        lastActive: user?.lastActive ?? "Never",
        createdAt: user?.createdAt ?? new Date().toISOString().slice(0, 10),
      };
      updateDemoUsers((current) => {
        const exists = current.some((entry) => entry.id === saved.id);
        return exists
          ? current.map((entry) => entry.id === saved.id ? saved : entry)
          : [saved, ...current];
      });
      return saved;
    },
    onSuccess: async (saved, { user }) => {
      queryClient.setQueryData<AdminUser[]>(["admin-users"], (current = []) => {
        const exists = current.some((entry) => entry.id === saved.id);
        return exists ? current.map((entry) => entry.id === saved.id ? saved : entry) : [saved, ...current];
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success(user ? "User updated successfully." : "User created successfully.");
      setDialogOpen(false);
      setEditingUser(null);
    },
    onError: (error) => {
      const message = axios.isAxiosError(error)
        ? ((error.response?.data as { message?: string } | undefined)?.message ?? "Unable to save the user.")
        : "Unable to save the user.";
      toast.error(message);
    },
  });

  const statusMutation = useMutation({
    mutationFn: async (user: AdminUser): Promise<AdminUser> => {
      const nextStatus: UserStatus = user.status === "Pending" || user.status === "Suspended" ? "Active" : "Suspended";
      if (user.id === "USR-002" && user.status === "Active") throw new Error("You cannot suspend your active administrator session.");
      const response = await apiClient.patch<SharedAdminUser>(`/admin/users/${user.id}/status`, { status: nextStatus.toUpperCase() });
      return toDisplayUser(response.data);
      const updated = { ...user, status: nextStatus };
      updateDemoUsers((current) =>
        current.map((entry) =>
          entry.id === updated.id ? updated : entry,
        ),
      );
      return updated;
    },
    onSuccess: async (updated) => {
      queryClient.setQueryData<AdminUser[]>(["admin-users"], (current = []) => current.map((user) => user.id === updated.id ? updated : user));
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success(updated.status === "Suspended" ? "User access suspended." : "User access restored.");
    },
    onError: () => toast.error("Unable to update user access."),
  });

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (usersQuery.data ?? []).filter((user) => {
      const matchesSearch = !term || [user.name, user.email, user.id, user.organization].some((value) => value.toLowerCase().includes(term));
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [roleFilter, search, statusFilter, usersQuery.data]);

  const columns = useMemo<ColumnDef<AdminUser>[]>(() => [
    {
      accessorKey: "name",
      header: "User",
      cell: ({ row }) => (
        <div className="flex min-w-56 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--secondary))] text-xs font-extrabold text-[hsl(var(--secondary-foreground))]">
            {row.original.name.split(" ").filter((part) => !part.includes(".")).slice(0, 2).map((part) => part[0]).join("")}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{row.original.name}</p>
            <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    { accessorKey: "role", header: "Role", cell: ({ getValue }) => <span className="text-sm font-bold">{getValue<UserRole>()}</span> },
    { accessorKey: "organization", header: "Organization", cell: ({ getValue }) => <span className="text-sm text-[hsl(var(--muted-foreground))]">{getValue<string>()}</span> },
    { accessorKey: "status", header: "Status", cell: ({ getValue }) => <span className={`clinical-badge ${statusClass(getValue<UserStatus>())}`}><span className="size-1.5 rounded-full bg-current" />{getValue<UserStatus>()}</span> },
    { accessorKey: "lastActive", header: "Last active", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-[hsl(var(--muted-foreground))]">{getValue<string>()}</span> },
    { accessorKey: "createdAt", header: "Created", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-[hsl(var(--muted-foreground))]">{new Date(getValue<string>()).toLocaleDateString()}</span> },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="clinical-button clinical-button-ghost size-9 p-0" aria-label={`Actions for ${row.original.name}`}>
              <FiMoreHorizontal aria-hidden="true" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={6} className="clinical-card z-50 min-w-48 p-2 shadow-2xl">
              <DropdownMenu.Item onSelect={() => { setEditingUser(row.original); setDialogOpen(true); }} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold outline-none hover:bg-[hsl(var(--muted))] focus:bg-[hsl(var(--muted))]">
                <FiEdit2 aria-hidden="true" /> Edit user
              </DropdownMenu.Item>
              <DropdownMenu.Item
                disabled={row.original.id === "USR-002" && row.original.status === "Active"}
                onSelect={() => statusMutation.mutate(row.original)}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold outline-none hover:bg-[hsl(var(--muted))] focus:bg-[hsl(var(--muted))] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40"
              >
                {row.original.status === "Active" ? <FiUserX aria-hidden="true" /> : <FiUserCheck aria-hidden="true" />}
                {row.original.status === "Pending" ? "Approve user" : row.original.status === "Suspended" ? "Reactivate user" : "Suspend access"}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      ),
    },
  ], [statusMutation]);

  const table = useReactTable({
    data: filteredUsers,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 6 } },
  });

  useEffect(() => {
    table.setPageIndex(0);
  }, [search, roleFilter, statusFilter, table]);

  const openCreate = () => {
    setEditingUser(null);
    setDialogOpen(true);
  };

  return (
    <div className="mx-auto max-w-[100rem] space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[hsl(var(--primary))]">Access governance</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Users and roles</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))]">Manage approved administrators and doctors using backend-enforced roles.</p>
        </div>
        <button type="button" onClick={openCreate} className="clinical-button clinical-button-primary">
          <FiPlus aria-hidden="true" /> Add user
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="User summary">
        <article className="clinical-card flex items-center gap-4 p-5">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]"><FiUsers aria-hidden="true" /></span>
          <div><p className="text-2xl font-extrabold">{usersQuery.data?.length ?? 0}</p><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Total accounts</p></div>
        </article>
        <article className="clinical-card flex items-center gap-4 p-5">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--accent))] text-[hsl(var(--success))]"><FiUserCheck aria-hidden="true" /></span>
          <div><p className="text-2xl font-extrabold">{usersQuery.data?.filter((user) => user.status === "Active").length ?? 0}</p><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Active users</p></div>
        </article>
        <article className="clinical-card flex items-center gap-4 p-5">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[hsl(var(--warning)/0.14)] text-[hsl(var(--warning))]"><FiShield aria-hidden="true" /></span>
          <div><p className="text-2xl font-extrabold">{usersQuery.data?.filter((user) => user.status === "Pending").length ?? 0}</p><p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">Pending approval</p></div>
        </article>
      </section>

      <section className="clinical-card overflow-hidden">
        <div className="grid gap-3 border-b border-[hsl(var(--border))] p-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center">
          <div className="relative min-w-0">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" aria-hidden="true" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="clinical-input clinical-input-icon-start" placeholder="Search name, email, ID, or organization" aria-label="Search users" />
          </div>
          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as "all" | UserRole)} className="clinical-input relative z-10 w-full appearance-auto bg-[hsl(var(--background))] pl-3" aria-label="Filter by role">
            <option value="all">All roles</option>
            <option value="Admin">Admin</option>
            <option value="Doctor">Doctor</option>
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | UserStatus)} className="clinical-input w-full" aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>
          <button type="button" onClick={() => void usersQuery.refetch()} className="clinical-button clinical-button-secondary size-11 shrink-0 p-0" aria-label="Refresh users" title="Refresh users">
            <FiRefreshCw aria-hidden="true" />
          </button>
        </div>

        {usersQuery.isLoading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="clinical-skeleton h-14" />)}</div>
        ) : usersQuery.isError ? (
          <div className="p-10 text-center">
            <FiAlertCircle className="mx-auto size-8 text-[hsl(var(--destructive))]" aria-hidden="true" />
            <h2 className="mt-3 font-extrabold">Unable to load users</h2>
            <button type="button" onClick={() => void usersQuery.refetch()} className="clinical-button clinical-button-primary mt-4">Retry</button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center">
            <FiUsers className="mx-auto size-8 text-[hsl(var(--muted-foreground))]" aria-hidden="true" />
            <h2 className="mt-3 font-extrabold">No users found</h2>
            <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Adjust the filters or create a new account.</p>
            <button type="button" onClick={openCreate} className="clinical-button clinical-button-primary mt-4"><FiPlus aria-hidden="true" /> Add user</button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="clinical-table min-w-[68rem]">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <th key={header.id}>
                          {header.isPlaceholder ? null : (
                            <button
                              type="button"
                              onClick={header.column.getToggleSortingHandler()}
                              disabled={!header.column.getCanSort()}
                              className="inline-flex items-center gap-1.5 disabled:cursor-default"
                            >
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {header.column.getCanSort() ? <FiChevronDown className={`transition ${header.column.getIsSorted() === "asc" ? "rotate-180" : ""} ${header.column.getIsSorted() ? "opacity-100" : "opacity-35"}`} aria-hidden="true" /> : null}
                            </button>
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t border-[hsl(var(--border))] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-bold text-[hsl(var(--muted-foreground))]">
                Showing {table.getRowModel().rows.length} of {filteredUsers.length} matching users
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Previous page"><FiChevronLeft aria-hidden="true" /></button>
                <span className="px-2 text-xs font-extrabold">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span>
                <button type="button" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="clinical-button clinical-button-secondary size-9 min-h-9 p-0" aria-label="Next page"><FiChevronRight aria-hidden="true" /></button>
              </div>
            </div>
          </>
        )}
      </section>

      <UserDialog
        open={dialogOpen}
        user={editingUser}
        onOpenChange={(open) => { setDialogOpen(open); if (!open) setEditingUser(null); }}
        onSave={async (values) => saveMutation.mutateAsync({ values, user: editingUser }).then(() => undefined)}
        saving={saveMutation.isPending}
      />
    </div>
  );
}
