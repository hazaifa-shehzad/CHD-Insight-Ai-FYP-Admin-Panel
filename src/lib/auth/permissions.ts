import type { AdminRole } from "@/lib/auth/admin-session";

export type Permission =
  | "dashboard:view"
  | "users:view"
  | "users:manage"
  | "roles:manage"
  | "cases:view"
  | "analyses:view"
  | "model:view"
  | "feedback:view"
  | "feedback:manage"
  | "settings:view"
  | "settings:manage"
  | "profile:manage"
  | "notifications:view";

const allPermissions: readonly Permission[] = [
  "dashboard:view",
  "users:view",
  "users:manage",
  "roles:manage",
  "cases:view",
  "analyses:view",
  "model:view",
  "feedback:view",
  "feedback:manage",
  "settings:view",
  "settings:manage",
  "profile:manage",
  "notifications:view",
];

export const rolePermissions: Readonly<Record<AdminRole, readonly Permission[]>> = {
  SUPER_ADMIN: allPermissions,
  ADMIN: [
    "dashboard:view",
    "users:view",
    "users:manage",
    "cases:view",
    "analyses:view",
    "model:view",
    "feedback:view",
    "feedback:manage",
    "settings:view",
    "settings:manage",
    "profile:manage",
    "notifications:view",
  ],
  SUPPORT_ADMIN: [
    "dashboard:view",
    "users:view",
    "cases:view",
    "analyses:view",
    "model:view",
    "feedback:view",
    "profile:manage",
    "notifications:view",
  ],
};

export function hasPermission(role: AdminRole, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}

export function hasAnyPermission(
  role: AdminRole,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function hasAllPermissions(
  role: AdminRole,
  permissions: readonly Permission[],
): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}
