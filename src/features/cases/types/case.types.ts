export type CaseStatus =
  | "submitted"
  | "processing"
  | "completed"
  | "failed"
  | "archived";

export type CasePriority = "routine" | "priority" | "urgent";

export type CaseDataSource = "clinical" | "ultrasound" | "multimodal";

export interface CaseDoctorSummary {
  id: string;
  name: string;
  email: string;
  specialty?: string | null;
}

export interface CaseAnalysisSummary {
  id: string;
  status: "queued" | "processing" | "completed" | "failed" | "cancelled";
  predictedClass?: string | null;
  confidence?: number | null;
  completedAt?: string | null;
}

export interface AdminCaseListItem {
  id: string;
  referenceCode: string;
  patientIdentifier: string;
  doctor: CaseDoctorSummary;
  status: CaseStatus;
  priority: CasePriority;
  dataSource: CaseDataSource;
  submittedAt: string;
  updatedAt: string;
  analysis?: CaseAnalysisSummary | null;
}

export interface AdminCaseDetails extends AdminCaseListItem {
  studyDate?: string | null;
  gestationalAgeWeeks?: number | null;
  maternalAgeYears?: number | null;
  clinicalDataCompleteness: number;
  ultrasoundImageCount: number;
  notes?: string | null;
  failureReason?: string | null;
}

export type CaseTimelineEventType =
  | "created"
  | "clinical-data-added"
  | "images-uploaded"
  | "analysis-started"
  | "analysis-completed"
  | "analysis-failed"
  | "status-changed";

export interface CaseTimelineEvent {
  id: string;
  type: CaseTimelineEventType;
  title: string;
  description?: string | null;
  occurredAt: string;
  actorName?: string | null;
}

export interface CasesQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: CaseStatus | "all";
  priority?: CasePriority | "all";
  dataSource?: CaseDataSource | "all";
  sortBy?: "submittedAt" | "updatedAt" | "referenceCode" | "status";
  sortOrder?: "asc" | "desc";
}

export interface PaginatedCases {
  items: AdminCaseListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
