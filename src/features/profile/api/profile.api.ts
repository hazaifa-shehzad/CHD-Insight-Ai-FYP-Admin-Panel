import { apiClient } from "@/lib/api/api-client";
import type { ApiResponse } from "@/types/api.types";
import type {
  AdminProfile,
  ChangePasswordInput,
  UpdateProfileInput,
} from "@/features/profile/types/profile.types";

const PROFILE_ENDPOINT = "/admin/profile";

export async function getAdminProfile(signal?: AbortSignal): Promise<AdminProfile> {
  const response = await apiClient.get<ApiResponse<AdminProfile>>(PROFILE_ENDPOINT, {
    signal,
  });
  return response.data.data;
}

export async function updateAdminProfile(
  input: UpdateProfileInput,
): Promise<AdminProfile> {
  const response = await apiClient.patch<ApiResponse<AdminProfile>>(
    PROFILE_ENDPOINT,
    input,
  );

  return response.data.data;
}

export async function changeAdminPassword(
  input: ChangePasswordInput,
): Promise<void> {
  await apiClient.post<ApiResponse<null>>(`${PROFILE_ENDPOINT}/change-password`, input);
}
