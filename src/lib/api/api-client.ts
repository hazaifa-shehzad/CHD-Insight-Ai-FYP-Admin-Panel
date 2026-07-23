import axios from "axios";

import { env } from "@/config/env";
import { toApiError } from "@/lib/api/api-error";

export const apiClient = axios.create({
  baseURL: env.NEXT_PUBLIC_ADMIN_API_URL,
  timeout: env.NEXT_PUBLIC_API_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    config.headers.set("X-Request-ID", crypto.randomUUID());
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const apiError = toApiError(error);

    if (apiError.statusCode === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("chd-admin:unauthorized"));
    }

    return Promise.reject(apiError);
  },
);
