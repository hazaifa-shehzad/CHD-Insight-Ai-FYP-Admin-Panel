import type { AxiosResponse } from "axios";

import { apiClient } from "@/lib/api/client";

import type {
  AuthenticatedAdmin,
  AuthMessageResponse,
  ForgotPasswordPayload,
  LoginCredentials,
  LoginResponse,
  ResetPasswordPayload,
} from "../types/auth.types";

interface ApiEnvelope<T> {
  data: T;
}

function unwrap<T>(response: AxiosResponse<T | ApiEnvelope<T>>): T {
  const payload = response.data;
  return typeof payload === "object" && payload !== null && "data" in payload
    ? (payload as ApiEnvelope<T>).data
    : (payload as T);
}

export async function loginAdmin(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse | ApiEnvelope<LoginResponse>>(
    "/admin/auth/login",
    credentials,
  );
  return unwrap(response);
}

export async function requestPasswordReset(
  payload: ForgotPasswordPayload,
): Promise<AuthMessageResponse> {
  const response = await apiClient.post<
    AuthMessageResponse | ApiEnvelope<AuthMessageResponse>
  >("/admin/auth/forgot-password", payload);
  return unwrap(response);
}

export async function resetAdminPassword(
  payload: ResetPasswordPayload,
): Promise<AuthMessageResponse> {
  const response = await apiClient.post<
    AuthMessageResponse | ApiEnvelope<AuthMessageResponse>
  >("/admin/auth/reset-password", payload);
  return unwrap(response);
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin> {
  const response = await apiClient.get<
    AuthenticatedAdmin | ApiEnvelope<AuthenticatedAdmin>
  >("/admin/auth/me");
  return unwrap(response);
}

export async function logoutAdmin(): Promise<void> {
  await apiClient.post("/admin/auth/logout");
}
