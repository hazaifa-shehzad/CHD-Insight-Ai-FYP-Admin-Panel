import type { AxiosResponse } from "axios";

import { apiClient } from "@/lib/api/client";

import type {
  CreateUserPayload,
  ManagedUser,
  UpdateUserPayload,
  UpdateUserStatusPayload,
  UserFilters,
  UsersPage,
} from "../types/user.types";

interface ApiEnvelope<T> {
  data: T;
}

function unwrap<T>(response: AxiosResponse<T | ApiEnvelope<T>>): T {
  const payload = response.data;
  return typeof payload === "object" && payload !== null && "data" in payload
    ? (payload as ApiEnvelope<T>).data
    : (payload as T);
}

export async function getUsers(filters: UserFilters): Promise<UsersPage> {
  const response = await apiClient.get<UsersPage | ApiEnvelope<UsersPage>>(
    "/admin/users",
    {
      params: {
        page: filters.page,
        pageSize: filters.pageSize,
        search: filters.search || undefined,
        role: filters.role === "all" ? undefined : filters.role,
        status: filters.status === "all" ? undefined : filters.status,
        sortBy: filters.sortBy,
        sortDirection: filters.sortDirection,
      },
    },
  );

  return unwrap(response);
}

export async function getUser(userId: string): Promise<ManagedUser> {
  const response = await apiClient.get<ManagedUser | ApiEnvelope<ManagedUser>>(
    `/admin/users/${userId}`,
  );
  return unwrap(response);
}

export async function createUser(
  payload: CreateUserPayload,
): Promise<ManagedUser> {
  const response = await apiClient.post<ManagedUser | ApiEnvelope<ManagedUser>>(
    "/admin/users",
    payload,
  );
  return unwrap(response);
}

export async function updateUser({
  userId,
  payload,
}: {
  userId: string;
  payload: UpdateUserPayload;
}): Promise<ManagedUser> {
  const response = await apiClient.patch<ManagedUser | ApiEnvelope<ManagedUser>>(
    `/admin/users/${userId}`,
    payload,
  );
  return unwrap(response);
}

export async function updateUserStatus({
  userId,
  status,
}: UpdateUserStatusPayload): Promise<ManagedUser> {
  const response = await apiClient.patch<ManagedUser | ApiEnvelope<ManagedUser>>(
    `/admin/users/${userId}/status`,
    { status },
  );
  return unwrap(response);
}
