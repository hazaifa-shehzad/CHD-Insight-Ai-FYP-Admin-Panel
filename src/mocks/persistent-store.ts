import type { AdminNotification, AdminUser, DoctorFeedback, MonitoredAnalysis, MonitoredCase, ModelMetadata } from "@/domain/admin-contracts";

import { adminNotifications, adminUsers, doctorFeedback, modelMetadata, monitoredAnalyses, monitoredCases } from "./admin-data";

export interface AdminMockState {
  users: AdminUser[];
  cases: MonitoredCase[];
  analyses: MonitoredAnalysis[];
  feedback: DoctorFeedback[];
  notifications: AdminNotification[];
  model: ModelMetadata;
}

const CACHE_NAME = "chd-admin-mock-state-v1";
const CACHE_KEY = "/__chd_admin_mock_state__";

const seed = (): AdminMockState => structuredClone({ users: adminUsers, cases: monitoredCases, analyses: monitoredAnalyses, feedback: doctorFeedback, notifications: adminNotifications, model: modelMetadata });

export async function readMockState(): Promise<AdminMockState> {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(CACHE_KEY);
  return response ? response.json() as Promise<AdminMockState> : seed();
}

export async function writeMockState(state: AdminMockState): Promise<void> {
  const cache = await caches.open(CACHE_NAME);
  await cache.put(CACHE_KEY, new Response(JSON.stringify(state), { headers: { "Content-Type": "application/json" } }));
}

export async function updateMockState<T>(updater: (state: AdminMockState) => T): Promise<T> {
  const state = await readMockState();
  const result = updater(state);
  await writeMockState(state);
  return result;
}
