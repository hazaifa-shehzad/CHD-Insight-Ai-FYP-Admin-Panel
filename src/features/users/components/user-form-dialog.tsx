"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { BiLoaderAlt, BiUserPlus, BiX } from "react-icons/bi";


import { useCreateUser, useUpdateUser } from "../hooks/use-users";
import { userFormSchema, type UserFormValues } from "../schemas/user.schema";
import type {
  CreateUserPayload,
  ManagedUser,
  UserRole,
} from "../types/user.types";

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: ManagedUser | null;
  availableRoles?: UserRole[];
}

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super admin",
  admin: "Admin",
  doctor: "Doctor",
};

const inputClassName =
  "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60";

function toPayload(values: UserFormValues): CreateUserPayload {
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim().toLowerCase(),
    role: values.role,
    status: values.status,
    phone: values.phone?.trim() || undefined,
    organization: values.organization?.trim() || undefined,
    specialization: values.specialization?.trim() || undefined,
  };
}

export function UserFormDialog({
  open,
  onOpenChange,
  user,
  availableRoles = ["super_admin", "admin", "doctor"],
}: UserFormDialogProps) {
  const isEditing = Boolean(user);
  const closeDialog = () => onOpenChange(false);
  const createMutation = useCreateUser({ onSuccess: closeDialog });
  const updateMutation = useUpdateUser({ onSuccess: closeDialog });
  const isPending = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      role: "doctor",
      status: "active",
      phone: "",
      organization: "",
      specialization: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    reset(
      user
        ? {
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status,
          phone: user.phone ?? "",
          organization: user.organization ?? "",
          specialization: user.specialization ?? "",
        }
        : {
          fullName: "",
          email: "",
          role: availableRoles.includes("doctor")
            ? "doctor"
            : (availableRoles[0] ?? "doctor"),
          status: "active",
          phone: "",
          organization: "",
          specialization: "",
        },
    );
  }, [availableRoles, open, reset, user]);

  const submit = (values: UserFormValues) => {
    const payload = toPayload(values);
    if (user) {
      updateMutation.mutate({ userId: user.id, payload });
      return;
    }
    createMutation.mutate(payload);
  };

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
            <Dialog.Content asChild onEscapeKeyDown={(event) => isPending && event.preventDefault()}>
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 8 }}
                transition={{ duration: 0.2 }}
                className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card shadow-xl focus:outline-none"
              >
                <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                      <BiUserPlus className="size-5" />
                    </div>
                    <div>
                      <Dialog.Title className="font-semibold text-card-foreground">
                        {isEditing ? "Edit user" : "Add user"}
                      </Dialog.Title>
                      <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                        {isEditing
                          ? "Update account details, role, or access status."
                          : "Create an account and assign its initial role."}
                      </Dialog.Description>
                    </div>
                  </div>
                  <Dialog.Close asChild disabled={isPending}>
                    <button
                      type="button"
                      className="grid size-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                      aria-label="Close user form"
                    >
                      <BiX className="size-6" />
                    </button>
                  </Dialog.Close>
                </div>

                <form onSubmit={handleSubmit(submit)} className="space-y-5 p-5 sm:p-6" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <label htmlFor="user-full-name" className="text-sm font-medium text-foreground">
                        Full name
                      </label>
                      <input
                        id="user-full-name"
                        className={inputClassName}
                        disabled={isPending}
                        aria-invalid={Boolean(errors.fullName)}
                        {...register("fullName")}
                      />
                      {errors.fullName ? (
                        <p role="alert" className="text-sm text-destructive">
                          {errors.fullName.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <label htmlFor="user-email" className="text-sm font-medium text-foreground">
                        Email address
                      </label>
                      <input
                        id="user-email"
                        type="email"
                        autoComplete="email"
                        className={inputClassName}
                        disabled={isPending}
                        aria-invalid={Boolean(errors.email)}
                        {...register("email")}
                      />
                      {errors.email ? (
                        <p role="alert" className="text-sm text-destructive">
                          {errors.email.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="user-role" className="text-sm font-medium text-foreground">
                        Role
                      </label>
                      <select
                        id="user-role"
                        className={inputClassName}
                        disabled={isPending}
                        {...register("role")}
                      >
                        {availableRoles.map((role) => (
                          <option key={role} value={role}>
                            {roleLabels[role]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="user-status" className="text-sm font-medium text-foreground">
                        Account status
                      </label>
                      <select
                        id="user-status"
                        className={inputClassName}
                        disabled={isPending}
                        {...register("status")}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                        <option value="pending">Pending invitation</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="user-phone" className="text-sm font-medium text-foreground">
                        Phone <span className="text-muted-foreground">(optional)</span>
                      </label>
                      <input
                        id="user-phone"
                        type="tel"
                        className={inputClassName}
                        disabled={isPending}
                        aria-invalid={Boolean(errors.phone)}
                        {...register("phone")}
                      />
                      {errors.phone ? (
                        <p role="alert" className="text-sm text-destructive">
                          {errors.phone.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="user-organization" className="text-sm font-medium text-foreground">
                        Organization <span className="text-muted-foreground">(optional)</span>
                      </label>
                      <input
                        id="user-organization"
                        className={inputClassName}
                        disabled={isPending}
                        {...register("organization")}
                      />
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <label htmlFor="user-specialization" className="text-sm font-medium text-foreground">
                        Clinical specialization <span className="text-muted-foreground">(optional)</span>
                      </label>
                      <input
                        id="user-specialization"
                        className={inputClassName}
                        disabled={isPending}
                        {...register("specialization")}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                    <Dialog.Close asChild disabled={isPending}>
                      <button
                        type="button"
                        className="h-10 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button
                      type="submit"
                      disabled={isPending || (isEditing && !isDirty)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isPending ? <BiLoaderAlt className="size-5 animate-spin" /> : null}
                      {isPending
                        ? "Saving…"
                        : isEditing
                          ? "Save changes"
                          : "Create user"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export default UserFormDialog;
