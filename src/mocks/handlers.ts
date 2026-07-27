import { http, HttpResponse } from "msw";
import { AnalysisStatus, FeedbackAdminStatus } from "@/domain/admin-contracts";

import { adminNotifications, adminUsers, doctorFeedback, modelMetadata, monitoredAnalyses, monitoredCases } from "./admin-data";
import { readMockState, updateMockState } from "./persistent-store";

const base = "/api/v1/admin";

export const adminHandlers = [
  http.get(`${base}/dashboard`, ({ request }) => {
    const period = new URL(request.url).searchParams.get("period") ?? "30d";
    const days = period === "7d" ? 7 : period === "90d" ? 90 : 30;
    const cutoff = new Date("2026-07-28T00:00:00+05:00").getTime() - days * 86_400_000;
    const within = (value: string) => new Date(value).getTime() >= cutoff;
    const cases = monitoredCases.filter((item) => within(item.submittedAt));
    const analyses = monitoredAnalyses.filter((item) => within(item.queuedAt));
    const completed = analyses.filter((item) => item.status === AnalysisStatus.COMPLETED);
    const distribution = Object.values(AnalysisStatus).map((name) => ({ name, value: analyses.filter((item) => item.status === name).length }));
    const recent = [...cases.map((item) => ({ id: item.id, type: "case", title: `Case ${item.id} submitted`, detail: "Ultrasound and clinical inputs received", time: item.submittedAt, href: `/cases/${item.id}` })), ...analyses.map((item) => ({ id: item.id, type: "analysis", title: `Analysis ${item.id} ${item.status.toLowerCase()}`, detail: "Read-only analysis monitoring update", time: item.completedAt ?? item.queuedAt, href: `/analyses/${item.id}` })), ...doctorFeedback.map((item) => ({ id: item.id, type: "feedback", title: `Feedback ${item.id} received`, detail: `Feedback linked to ${item.analysisId}`, time: item.createdAt, href: "/feedback" }))].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 4);
    const bucketCount = period === "7d" ? 7 : period === "90d" ? 3 : 4;
    const bucketDays = days / bucketCount;
    const trend = Array.from({ length: bucketCount }, (_, index) => {
      const start = cutoff + index * bucketDays * 86_400_000;
      const end = start + bucketDays * 86_400_000;
      const count = (items: Array<{ submittedAt?: string; queuedAt?: string }>, key: "submittedAt" | "queuedAt") => items.filter((item) => { const timestamp = new Date(item[key] ?? 0).getTime(); return timestamp >= start && (index === bucketCount - 1 ? timestamp <= end : timestamp < end); }).length;
      return { label: period === "7d" ? new Date(start).toLocaleDateString(undefined, { weekday: "short" }) : period === "30d" ? `Week ${index + 1}` : new Date(start).toLocaleDateString(undefined, { month: "short" }), cases: count(cases, "submittedAt"), analyses: count(completed, "queuedAt") };
    });
    return HttpResponse.json({ metrics: { totalUsers: adminUsers.filter((item) => item.status === "ACTIVE").length, monitoredCases: cases.length, completedAnalyses: completed.length, pendingFeedback: doctorFeedback.filter((item) => item.adminStatus === FeedbackAdminStatus.NEW || item.adminStatus === FeedbackAdminStatus.REVIEWED).length }, trend, distribution, status: [{ label: "Admin API", value: "Available", state: "healthy" }, { label: "AI service", value: "Available", state: "healthy" }, { label: "Processing queue", value: `${analyses.filter((item) => item.status === AnalysisStatus.QUEUED).length} waiting`, state: "warning" }, { label: "Last model metadata synchronization", value: new Date(modelMetadata.lastSyncedAt).toLocaleString(), state: "healthy" }], recent });
  }),
  http.get(`${base}/users`, async () => HttpResponse.json((await readMockState()).users)),
  http.post(`${base}/users`, async ({ request }) => {
    const input = await request.json() as Omit<typeof adminUsers[number], "id" | "createdAt" | "lastActiveAt">;
    const result = await updateMockState((state) => {
      if (state.users.some((item) => item.email.toLowerCase() === input.email.toLowerCase())) return null;
      const user = { ...input, id: `USR-${String(state.users.length + 1).padStart(3, "0")}`, createdAt: new Date().toISOString(), lastActiveAt: null };
      state.users.unshift(user);
      return user;
    });
    return result ? HttpResponse.json(result, { status: 201 }) : HttpResponse.json({ message: "An account already uses this email." }, { status: 409 });
  }),
  http.patch(`${base}/users/:userId/status`, async ({ params, request }) => {
    const { status } = await request.json() as { status: typeof adminUsers[number]["status"] };
    const user = await updateMockState((state) => {
      const target = state.users.find((item) => item.id === params.userId);
      if (target) target.status = status;
      return target ?? null;
    });
    return user ? HttpResponse.json(user) : HttpResponse.json({ message: "User not found" }, { status: 404 });
  }),
  http.get(`${base}/cases`, () => HttpResponse.json(monitoredCases)),
  http.get(`${base}/cases/:caseId`, ({ params }) => {
    const item = monitoredCases.find((caseItem) => caseItem.id === params.caseId);
    return item ? HttpResponse.json(item) : HttpResponse.json({ message: "Case not found" }, { status: 404 });
  }),
  http.get(`${base}/analyses`, () => HttpResponse.json(monitoredAnalyses)),
  http.get(`${base}/analyses/:analysisId`, ({ params }) => {
    const item = monitoredAnalyses.find((analysis) => analysis.id === params.analysisId);
    return item ? HttpResponse.json(item) : HttpResponse.json({ message: "Analysis not found" }, { status: 404 });
  }),
  http.get(`${base}/ai-model`, () => HttpResponse.json(modelMetadata)),
  http.get(`${base}/feedback`, async () => HttpResponse.json((await readMockState()).feedback)),
  http.patch(`${base}/feedback/:feedbackId`, async ({ params, request }) => {
    const update = await request.json() as { adminStatus?: "NEW" | "REVIEWED" | "RESOLVED"; internalAdminNote?: string };
    const feedback = await updateMockState((state) => {
      const target = state.feedback.find((item) => item.feedbackId === params.feedbackId);
      if (!target) return null;
      if (update.adminStatus) target.adminStatus = update.adminStatus as typeof target.adminStatus;
      if (update.internalAdminNote !== undefined) target.internalAdminNote = update.internalAdminNote;
      target.reviewedBy = "USR-002";
      target.reviewedAt = new Date().toISOString();
      if (target.adminStatus === "RESOLVED") target.resolvedAt = target.reviewedAt;
      return target;
    });
    return feedback ? HttpResponse.json(feedback) : HttpResponse.json({ message: "Feedback not found" }, { status: 404 });
  }),
  http.get(`${base}/notifications`, async () => { const notifications = (await readMockState()).notifications; return HttpResponse.json({ items: notifications, total: notifications.length, unreadCount: notifications.filter((item) => !item.readAt).length }); }),
  http.patch(`${base}/notifications/:notificationId/read`, async ({ params }) => { const item = await updateMockState((state) => { const target = state.notifications.find((notification) => notification.id === params.notificationId); if (target) target.readAt = new Date().toISOString(); return target ?? null; }); return item ? HttpResponse.json({ data: item }) : HttpResponse.json({ message: "Notification not found" }, { status: 404 }); }),
  http.patch(`${base}/notifications/read-all`, async () => { const readAt = new Date().toISOString(); await updateMockState((state) => { state.notifications.forEach((item) => { item.readAt = readAt; }); }); return HttpResponse.json({ data: { readAt } }); }),
];
