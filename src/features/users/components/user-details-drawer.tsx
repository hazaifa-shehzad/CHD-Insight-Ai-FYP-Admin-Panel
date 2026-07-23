"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import {
  BiAnalyse,
  BiBuilding,
  BiCalendar,
  BiEnvelope,
  BiFolder,
  BiPhone,
  BiShield,
  BiTime,
  BiUser,
  BiX,
} from "react-icons/bi";

import { cn } from "@/lib/utils";

import type { ManagedUser, UserRole, UserStatus } from "../types/user.types";

interface UserDetailsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: ManagedUser | null;
  isLoading?: boolean;
  error?: string | null;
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

function formatDate(value?: string | null): string {
  if (!value) return "Never";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BiUser;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-3 py-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export function UserDetailsDrawer({
  open,
  onOpenChange,
  user,
  isLoading = false,
  error,
}: UserDetailsDrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 34 }}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-card shadow-xl focus:outline-none"
              >
                <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
                  <div>
                    <Dialog.Title className="font-semibold text-card-foreground">
                      User details
                    </Dialog.Title>
                    <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                      Account, role, and recent usage information.
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="grid size-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label="Close user details"
                    >
                      <BiX className="size-6" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                  {isLoading ? (
                    <div className="space-y-4">
                      <div className="h-24 animate-pulse rounded-2xl bg-muted" />
                      {Array.from({ length: 7 }, (_, index) => (
                        <div key={index} className="h-14 animate-pulse rounded-xl bg-muted" />
                      ))}
                    </div>
                  ) : error ? (
                    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
                      <p className="font-semibold text-foreground">Unable to load user</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
                    </div>
                  ) : !user ? (
                    <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center">
                      <BiUser className="mx-auto size-9 text-muted-foreground" />
                      <p className="mt-3 font-medium text-foreground">No user selected</p>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-2xl border border-border bg-muted/30 p-4">
                        <div className="flex items-center gap-4">
                          {user.avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.avatarUrl}
                              alt=""
                              className="size-14 rounded-2xl object-cover"
                            />
                          ) : (
                            <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary">
                              {user.fullName
                                .split(" ")
                                .slice(0, 2)
                                .map((part) => part[0])
                                .join("")
                                .toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-lg font-semibold text-foreground">
                              {user.fullName}
                            </p>
                            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                                {roleLabels[user.role]}
                              </span>
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-xs font-semibold",
                                  user.status === "suspended"
                                    ? "bg-destructive/10 text-destructive"
                                    : user.status === "active"
                                      ? "bg-secondary text-secondary-foreground"
                                      : "bg-muted text-muted-foreground",
                                )}
                              >
                                {statusLabels[user.status]}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-border p-4">
                          <BiFolder className="size-5 text-primary" />
                          <p className="mt-3 text-2xl font-semibold text-foreground">
                            {user.casesCount.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">Cases submitted</p>
                        </div>
                        <div className="rounded-xl border border-border p-4">
                          <BiAnalyse className="size-5 text-primary" />
                          <p className="mt-3 text-2xl font-semibold text-foreground">
                            {user.analysesCount.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">Analyses initiated</p>
                        </div>
                      </div>

                      <div className="mt-5 divide-y divide-border">
                        <DetailRow icon={BiEnvelope} label="Email" value={user.email} />
                        <DetailRow icon={BiPhone} label="Phone" value={user.phone || "Not provided"} />
                        <DetailRow
                          icon={BiBuilding}
                          label="Organization"
                          value={user.organization || "Not provided"}
                        />
                        <DetailRow
                          icon={BiShield}
                          label="Specialization"
                          value={user.specialization || "Not provided"}
                        />
                        <DetailRow
                          icon={BiTime}
                          label="Last login"
                          value={formatDate(user.lastLoginAt)}
                        />
                        <DetailRow
                          icon={BiCalendar}
                          label="Created"
                          value={formatDate(user.createdAt)}
                        />
                        <DetailRow
                          icon={BiCalendar}
                          label="Last updated"
                          value={formatDate(user.updatedAt)}
                        />
                      </div>
                    </>
                  )}
                </div>
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export default UserDetailsDrawer;
