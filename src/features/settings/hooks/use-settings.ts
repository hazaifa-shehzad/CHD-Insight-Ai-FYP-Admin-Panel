"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getSystemSettings,
  updateSystemSettings,
} from "@/features/settings/api/settings.api";
import type {
  SystemSettings,
  UpdateSystemSettingsInput,
} from "@/features/settings/types/settings.types";
import type { ApiError } from "@/lib/api/api-error";

export const settingsKeys = {
  all: ["admin-settings"] as const,
  detail: () => [...settingsKeys.all, "detail"] as const,
};

export function useSettings() {
  const queryClient = useQueryClient();

  const settingsQuery = useQuery<SystemSettings, ApiError>({
    queryKey: settingsKeys.detail(),
    queryFn: ({ signal }) => getSystemSettings(signal),
  });

  const updateSettingsMutation = useMutation<
    SystemSettings,
    ApiError,
    UpdateSystemSettingsInput
  >({
    mutationFn: (input: UpdateSystemSettingsInput) => updateSystemSettings(input),
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(settingsKeys.detail(), updatedSettings);
      toast.success("Settings saved", {
        description: "The admin configuration has been updated successfully.",
      });
    },
    onError: (error: ApiError) => {
      toast.error("Settings could not be saved", {
        description: error.message,
      });
    },
  });

  return {
    settingsQuery,
    updateSettingsMutation,
  };
}
