export type UserRole = "super_admin" | "admin" | "doctor";
export type UserStatus = "active" | "inactive" | "suspended" | "pending";
export type UserSortField = "fullName" | "email" | "role" | "status" | "createdAt";
export type SortDirection = "asc" | "desc";

export interface ManagedUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string | null;
  phone?: string | null;
  organization?: string | null;
  specialization?: string | null;
  casesCount: number;
  analysesCount: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
}

export interface UserFilters {
  page: number;
  pageSize: number;
  search?: string;
  role?: UserRole | "all";
  status?: UserStatus | "all";
  sortBy?: UserSortField;
  sortDirection?: SortDirection;
}

export interface UsersPage {
  items: ManagedUser[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateUserPayload {
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  organization?: string;
  specialization?: string;
}

export type UpdateUserPayload = Partial<CreateUserPayload>;

export interface UpdateUserStatusPayload {
  userId: string;
  status: UserStatus;
}
