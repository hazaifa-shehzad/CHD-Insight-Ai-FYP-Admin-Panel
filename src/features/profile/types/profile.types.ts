import type { AdminRole } from "@/lib/auth/admin-session";

export interface AdminProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: AdminRole;
  jobTitle: string;
  phone: string;
  avatarUrl: string | null;
  lastLoginAt: string | null;
  updatedAt: string;
}

export interface UpdateProfileInput {
  firstName: string;
  lastName: string;
  jobTitle: string;
  phone: string;
  avatarUrl: string | null;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
