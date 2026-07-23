import { z } from "zod";

function isSecureUrl(value: string): boolean {
  if (value === "") {
    return true;
  }

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const passwordSchema = z
  .string()
  .min(12, "Password must contain at least 12 characters.")
  .max(128, "Password must not exceed 128 characters.")
  .regex(/[a-z]/, "Include at least one lowercase letter.")
  .regex(/[A-Z]/, "Include at least one uppercase letter.")
  .regex(/\d/, "Include at least one number.")
  .regex(/[^A-Za-z0-9]/, "Include at least one special character.");

export const profileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must contain at least 2 characters.")
    .max(60, "First name must not exceed 60 characters."),
  lastName: z
    .string()
    .trim()
    .min(2, "Last name must contain at least 2 characters.")
    .max(60, "Last name must not exceed 60 characters."),
  jobTitle: z
    .string()
    .trim()
    .min(2, "Job title must contain at least 2 characters.")
    .max(100, "Job title must not exceed 100 characters."),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number must not exceed 30 characters.")
    .refine(
      (value) => value === "" || /^[+()\-\s\d]{7,30}$/.test(value),
      "Enter a valid phone number.",
    ),
  avatarUrl: z
    .string()
    .trim()
    .max(500, "Avatar URL is too long.")
    .refine(isSecureUrl, "Enter a valid HTTPS image URL."),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Enter your current password.")
      .max(128, "Password must not exceed 128 characters."),
    newPassword: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, "Confirm your new password.")
      .max(128, "Password must not exceed 128 characters."),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "The new password must be different from the current password.",
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type ProfileFormValues = z.infer<typeof profileSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
