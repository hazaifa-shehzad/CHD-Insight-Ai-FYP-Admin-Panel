import { apiClient } from "@/lib/api/api-client";
import type { AdminUser } from "@/domain/admin-contracts";

export type CreateSharedUserInput = Pick<AdminUser, "fullName" | "email" | "role" | "organization" | "status">;
export const getSharedUsers = async () => (await apiClient.get<AdminUser[]>("/admin/users")).data;
export const createSharedUser = async (input: CreateSharedUserInput) => (await apiClient.post<AdminUser>("/admin/users", input)).data;
export const updateSharedUserStatus = async (id: string, status: AdminUser["status"]) => (await apiClient.patch<AdminUser>(`/admin/users/${id}/status`, { status })).data;
