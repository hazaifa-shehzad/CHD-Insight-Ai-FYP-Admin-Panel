export type DashboardPeriod = "7d" | "30d" | "90d" | "12m";

export type DashboardMetricKey =
  | "total_cases"
  | "completed_analyses"
  | "active_doctors"
  | "failed_analyses";

export interface DashboardMetric {
  key: DashboardMetricKey;
  label: string;
  value: number;
  changePercentage?: number | null;
  helperText?: string;
}

export interface CaseTrendPoint {
  date: string;
  label: string;
  totalCases: number;
  completedAnalyses: number;
  failedAnalyses: number;
}

export type AnalysisStatus =
  | "queued"
  | "processing"
  | "completed"
  | "failed";

export interface AnalysisStatusDatum {
  status: AnalysisStatus;
  label: string;
  value: number;
}

export type ClinicalOutcome = "chd" | "non_chd" | "inconclusive";

export interface OutcomeDistributionDatum {
  outcome: ClinicalOutcome;
  label: string;
  value: number;
}

export type RecentCaseStatus =
  | "submitted"
  | "processing"
  | "completed"
  | "failed";

export interface RecentCase {
  id: string;
  caseReference: string;
  patientReference: string;
  submittedBy: string;
  submittedAt: string;
  status: RecentCaseStatus;
  outcome?: ClinicalOutcome | null;
  confidence?: number | null;
}

export interface RecentFailure {
  id: string;
  caseReference: string;
  stage: string;
  reason: string;
  failedAt: string;
  retryable: boolean;
}

export type ServiceStatus = "operational" | "degraded" | "unavailable";

export interface SystemServiceStatus {
  id: string;
  label: string;
  status: ServiceStatus;
  detail?: string;
  lastCheckedAt: string;
}

export interface SystemStatusSummaryData {
  overallStatus: ServiceStatus;
  services: SystemServiceStatus[];
}

export interface DashboardOverview {
  period: DashboardPeriod;
  generatedAt: string;
  metrics: DashboardMetric[];
  caseTrend: CaseTrendPoint[];
  analysisStatuses: AnalysisStatusDatum[];
  outcomeDistribution: OutcomeDistributionDatum[];
  recentCases: RecentCase[];
  recentFailures: RecentFailure[];
  systemStatus: SystemStatusSummaryData;
}
