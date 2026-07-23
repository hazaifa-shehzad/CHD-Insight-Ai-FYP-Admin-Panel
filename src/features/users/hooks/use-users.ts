"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";

import {
  createUser,
  getUser,
  getUsers,
  updateUser,
  updateUserStatus,
} from "../api/users.api";
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UpdateUserStatusPayload,
  UserFilters,
} from "../types/user.types";

export const usersQueryKeys = {
  all: ["admin-users"] as const,
  lists: () => [...usersQueryKeys.all, "list"] as const,
  list: (filters: UserFilters) => [...usersQueryKeys.lists(), filters] as const,
  details: () => [...usersQueryKeys.all, "detail"] as const,
  detail: (userId: string) => [...usersQueryKeys.details(), userId] as const,
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; }>(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong";
}

export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: usersQueryKeys.list(filters),
    queryFn: () => getUsers(filters),
    placeholderData: (previousData) => previousData,
    staleTime: 30 * 1000,
  });
}

export function useUser(userId?: string) {
  return useQuery({
    queryKey: usersQueryKeys.detail(userId ?? ""),
    queryFn: () => getUser(userId as string),
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
  });
}

export function useCreateUser(options?: { onSuccess?: () => void; }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() });
      queryClient.setQueryData(usersQueryKeys.detail(user.id), user);
      toast.success("User created", {
        description: `${user.fullName} can now access the assigned workspace.`,
      });
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.error("Unable to create user", {
        description: getErrorMessage(error),
      });
    },
  });
}

export function useUpdateUser(options?: { onSuccess?: () => void; }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: UpdateUserPayload;
    }) => updateUser({ userId, payload }),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() });
      queryClient.setQueryData(usersQueryKeys.detail(user.id), user);
      toast.success("User updated", {
        description: `${user.fullName}'s account details were saved.`,
      });
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.error("Unable to update user", {
        description: getErrorMessage(error),
      });
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateUserStatusPayload) => updateUserStatus(payload),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists() });
      queryClient.setQueryData(usersQueryKeys.detail(user.id), user);
      toast.success("Account status updated", {
        description: `${user.fullName} is now ${user.status}.`,
      });
    },
    onError: (error) => {
      toast.error("Unable to change account status", {
        description: getErrorMessage(error),
      });
    },
  });
}
