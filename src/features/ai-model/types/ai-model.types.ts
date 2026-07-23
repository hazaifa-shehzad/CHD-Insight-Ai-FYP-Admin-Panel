export type AiModelStatus = "active" | "validation" | "inactive";

export interface AiModelMetric {
  key: "auc" | "accuracy" | "sensitivity" | "specificity" | "precision" | "f1";
  label: string;
  value: number;
  description: string;
}

export interface SupportedChdClass {
  id: string;
  code: string;
  name: string;
  category: "non-chd" | "chd";
  description: string;
}

export interface AiModelInformation {
  id: string;
  name: string;
  version: string;
  status: AiModelStatus;
  architecture: string;
  task: string;
  modalities: Array<"clinical" | "ultrasound">;
  releasedAt: string;
  lastValidatedAt: string;
  trainingDataset: string;
  validationCohortSize: number;
  metrics: AiModelMetric[];
  supportedClasses: SupportedChdClass[];
  clinicalDisclaimer: string;
}
