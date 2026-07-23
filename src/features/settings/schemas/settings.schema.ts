import { z } from "zod";

export const settingsSchema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(2, "Organization name must contain at least 2 characters.")
    .max(100, "Organization name must not exceed 100 characters."),
  supportEmail: z
    .string()
    .trim()
    .email("Enter a valid support email address.")
    .max(160, "Email address is too long."),
  defaultTimezone: z
    .string()
    .trim()
    .min(1, "Select a default timezone.")
    .max(80, "Timezone value is too long."),
  dateFormat: z.enum(["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]),
  sessionTimeoutMinutes: z
    .number()
    .int("Session timeout must be a whole number.")
    .min(5, "Session timeout must be at least 5 minutes.")
    .max(480, "Session timeout cannot exceed 480 minutes."),
  notifyOnCriticalAnalysis: z.boolean(),
  notifyOnNewFeedback: z.boolean(),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;
