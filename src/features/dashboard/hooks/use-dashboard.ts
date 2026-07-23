"use client";

import { useQuery } from "@tanstack/react-query";

import { getDashboardOverview } from "../api/dashboard.api";
import type { DashboardPeriod } from "../types/dashboard.types";

export const dashboardQueryKeys = {
  all: ["admin-dashboard"] as const,
  overview: (period: DashboardPeriod) =>
    [...dashboardQueryKeys.all, "overview", period] as const,
};

export function useDashboard(period: DashboardPeriod = "30d") {
  return useQuery({
    queryKey: dashboardQueryKeys.overview(period),
    queryFn: () => getDashboardOverview(period),
    staleTime: 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
}
