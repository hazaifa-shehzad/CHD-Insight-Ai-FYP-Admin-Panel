import { apiClient } from "@/lib/api/api-client";
import type { ApiResponse } from "@/types/api.types";
import type {
  SystemSettings,
  UpdateSystemSettingsInput,
} from "@/features/settings/types/settings.types";

const SETTINGS_ENDPOINT = "/admin/settings";

export async function getSystemSettings(signal?: AbortSignal): Promise<SystemSettings> {
  const response = await apiClient.get<ApiResponse<SystemSettings>>(SETTINGS_ENDPOINT, {
    signal,
  });
  return response.data.data;
}

export async function updateSystemSettings(
  input: UpdateSystemSettingsInput,
): Promise<SystemSettings> {
  const response = await apiClient.patch<ApiResponse<SystemSettings>>(
    SETTINGS_ENDPOINT,
    input,
  );

  return response.data.data;
}
