import type { AxiosResponse } from "axios";

import { apiClient } from "@/lib/api/client";

import type {
  DashboardOverview,
  DashboardPeriod,
} from "../types/dashboard.types";

interface ApiEnvelope<T> {
  data: T;
}

function unwrap<T>(response: AxiosResponse<T | ApiEnvelope<T>>): T {
  const payload = response.data;
  return typeof payload === "object" && payload !== null && "data" in payload
    ? (payload as ApiEnvelope<T>).data
    : (payload as T);
}

export async function getDashboardOverview(
  period: DashboardPeriod,
): Promise<DashboardOverview> {
  const response = await apiClient.get<
    DashboardOverview | ApiEnvelope<DashboardOverview>
  >("/admin/dashboard/overview", {
    params: { period },
  });

  return unwrap(response);
}
