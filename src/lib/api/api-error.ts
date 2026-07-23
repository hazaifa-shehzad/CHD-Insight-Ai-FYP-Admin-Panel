import axios, { type AxiosError } from "axios";

import type { ApiErrorBody } from "@/types/api.types";

export class ApiError extends Error {
  readonly statusCode?: number;
  readonly code?: string;
  readonly details?: unknown;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    options: {
      statusCode?: number;
      code?: string;
      details?: unknown;
      fieldErrors?: Record<string, string[]>;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "ApiError";
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
    this.fieldErrors = options.fieldErrors;
  }
}

function resolveMessage(payload: ApiErrorBody | undefined, fallback: string): string {
  const message = payload?.message;

  if (Array.isArray(message)) {
    return message.join(" ");
  }

  return message?.trim() || fallback;
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const axiosError = error as AxiosError<ApiErrorBody>;
    const statusCode = axiosError.response?.status;
    const payload = axiosError.response?.data;

    return new ApiError(
      resolveMessage(payload, axiosError.message || "The request could not be completed."),
      {
        statusCode,
        code: payload?.code ?? axiosError.code,
        details: payload?.details,
        fieldErrors: payload?.errors,
        cause: error,
      },
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message, { cause: error });
  }

  return new ApiError("An unexpected error occurred.", { cause: error });
}
