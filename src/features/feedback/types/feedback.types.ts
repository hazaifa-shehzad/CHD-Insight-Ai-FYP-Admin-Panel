export type FeedbackCategory =
  | "prediction-quality"
  | "explainability"
  | "usability"
  | "workflow"
  | "other";

export type FeedbackStatus = "new" | "reviewed" | "resolved";

export interface FeedbackDoctorSummary {
  id: string;
  name: string;
  email: string;
  specialty?: string | null;
}

export interface DoctorFeedbackListItem {
  id: string;
  referenceCode: string;
  doctor: FeedbackDoctorSummary;
  caseReference?: string | null;
  analysisReference?: string | null;
  category: FeedbackCategory;
  status: FeedbackStatus;
  rating: number;
  summary: string;
  submittedAt: string;
}

export interface DoctorFeedbackDetails extends DoctorFeedbackListItem {
  comment: string;
  suggestedImprovement?: string | null;
  modelVersion?: string | null;
  predictedClass?: string | null;
  confidence?: number | null;
  reviewedAt?: string | null;
  resolvedAt?: string | null;
}

export interface FeedbackQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: FeedbackStatus | "all";
  category?: FeedbackCategory | "all";
  rating?: 1 | 2 | 3 | 4 | 5 | "all";
  sortBy?: "submittedAt" | "rating" | "status";
  sortOrder?: "asc" | "desc";
}

export interface PaginatedFeedback {
  items: DoctorFeedbackListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
