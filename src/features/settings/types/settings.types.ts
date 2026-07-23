export type AdminDateFormat = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";

export interface SystemSettings {
  id: string;
  organizationName: string;
  supportEmail: string;
  defaultTimezone: string;
  dateFormat: AdminDateFormat;
  sessionTimeoutMinutes: number;
  notifyOnCriticalAnalysis: boolean;
  notifyOnNewFeedback: boolean;
  updatedAt: string;
  updatedBy?: {
    id: string;
    name: string;
  } | null;
}

export interface UpdateSystemSettingsInput {
  organizationName: string;
  supportEmail: string;
  defaultTimezone: string;
  dateFormat: AdminDateFormat;
  sessionTimeoutMinutes: number;
  notifyOnCriticalAnalysis: boolean;
  notifyOnNewFeedback: boolean;
}
