"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";

import {
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  requestPasswordReset,
  resetAdminPassword,
} from "../api/auth.api";
import type {
  ForgotPasswordPayload,
  LoginCredentials,
  LoginResponse,
  ResetPasswordPayload,
} from "../types/auth.types";

export const authQueryKeys = {
  all: ["admin-auth"] as const,
  current: () => [...authQueryKeys.all, "current"] as const,
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong";
}

export function useCurrentAdmin(enabled = true) {
  return useQuery({
    queryKey: authQueryKeys.current(),
    queryFn: getCurrentAdmin,
    enabled,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin(options?: {
  onSuccess?: (data: LoginResponse) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => loginAdmin(credentials),
    onSuccess: (data) => {
      queryClient.setQueryData(authQueryKeys.current(), data.user);
      toast.success("Welcome back", {
        description: "You are now signed in to the admin panel.",
      });
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      toast.error("Unable to sign in", {
        description: getErrorMessage(error),
      });
    },
  });
}

export function useForgotPassword(options?: {
  onSuccess?: (message: string) => void;
}) {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) => requestPasswordReset(payload),
    onSuccess: (data) => {
      toast.success("Reset link requested", { description: data.message });
      options?.onSuccess?.(data.message);
    },
    onError: (error) => {
      toast.error("Request failed", { description: getErrorMessage(error) });
    },
  });
}

export function useResetPassword(options?: {
  onSuccess?: (message: string) => void;
}) {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetAdminPassword(payload),
    onSuccess: (data) => {
      toast.success("Password updated", { description: data.message });
      options?.onSuccess?.(data.message);
    },
    onError: (error) => {
      toast.error("Password reset failed", {
        description: getErrorMessage(error),
      });
    },
  });
}

export function useLogout(options?: { onSuccess?: () => void; }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutAdmin,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authQueryKeys.all });
      toast.success("Signed out successfully");
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.error("Unable to sign out", {
        description: getErrorMessage(error),
      });
    },
  });
}
