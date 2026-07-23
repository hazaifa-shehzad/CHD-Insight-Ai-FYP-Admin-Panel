"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  changeAdminPassword,
  getAdminProfile,
  updateAdminProfile,
} from "@/features/profile/api/profile.api";
import type {
  AdminProfile,
  ChangePasswordInput,
  UpdateProfileInput,
} from "@/features/profile/types/profile.types";
import type { ApiError } from "@/lib/api/api-error";

export const profileKeys = {
  all: ["admin-profile"] as const,
  detail: () => [...profileKeys.all, "detail"] as const,
};

export function useProfile() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery<AdminProfile, ApiError>({
    queryKey: profileKeys.detail(),
    queryFn: ({ signal }) => getAdminProfile(signal),
  });

  const updateProfileMutation = useMutation<
    AdminProfile,
    ApiError,
    UpdateProfileInput
  >({
    mutationFn: (input: UpdateProfileInput) => updateAdminProfile(input),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(profileKeys.detail(), updatedProfile);
      toast.success("Profile updated", {
        description: "Your administrator profile changes have been saved.",
      });
    },
    onError: (error: ApiError) => {
      toast.error("Profile could not be updated", {
        description: error.message,
      });
    },
  });

  return {
    profileQuery,
    updateProfileMutation,
  };
}

export function useChangePassword() {
  const changePasswordMutation = useMutation<void, ApiError, ChangePasswordInput>({
    mutationFn: (input: ChangePasswordInput) => changeAdminPassword(input),
    onSuccess: () => {
      toast.success("Password changed", {
        description: "Your administrator password has been updated securely.",
      });
    },
    onError: (error: ApiError) => {
      toast.error("Password could not be changed", {
        description: error.message,
      });
    },
  });

  return { changePasswordMutation };
}
