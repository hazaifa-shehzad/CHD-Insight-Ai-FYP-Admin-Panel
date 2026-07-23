export type AnalysisStatus =
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export type AnalysisModality = "clinical" | "ultrasound" | "multimodal";

export type AnalysisRiskLevel = "low" | "moderate" | "high" | "critical";

export interface AnalysisDoctorSummary {
  id: string;
  name: string;
  email: string;
}

export interface AnalysisCaseSummary {
  id: string;
  referenceCode: string;
  patientIdentifier: string;
}

export interface AnalysisResult {
  predictedClass: string;
  confidence: number;
  riskLevel: AnalysisRiskLevel;
  classProbabilities: Array<{
    className: string;
    probability: number;
  }>;
  explainabilityAvailable: boolean;
  generatedAt: string;
  disclaimer: string;
}

export interface AdminAnalysisListItem {
  id: string;
  referenceCode: string;
  case: AnalysisCaseSummary;
  doctor: AnalysisDoctorSummary;
  status: AnalysisStatus;
  modality: AnalysisModality;
  modelVersion: string;
  queuedAt: string;
  startedAt?: string | null;
  completedAt?: string | null;
  durationMs?: number | null;
  retryCount: number;
  result?: Pick<AnalysisResult, "predictedClass" | "confidence" | "riskLevel"> | null;
  failureReason?: string | null;
}

export interface AdminAnalysisDetails extends AdminAnalysisListItem {
  result?: AnalysisResult | null;
  reportAvailable: boolean;
  inputSummary: {
    clinicalFeatureCount: number;
    ultrasoundImageCount: number;
    clinicalDataCompleteness: number;
  };
  processingStages: Array<{
    name: string;
    status: "pending" | "running" | "completed" | "failed";
    startedAt?: string | null;
    completedAt?: string | null;
  }>;
}

export interface AnalysesQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: AnalysisStatus | "all";
  modality?: AnalysisModality | "all";
  sortBy?: "queuedAt" | "completedAt" | "status" | "referenceCode";
  sortOrder?: "asc" | "desc";
}

export interface PaginatedAnalyses {
  items: AdminAnalysisListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface RetryAnalysisPayload {
  reason?: string;
}

export interface RetryAnalysisResponse {
  analysisId: string;
  status: AnalysisStatus;
  queuedAt: string;
}
