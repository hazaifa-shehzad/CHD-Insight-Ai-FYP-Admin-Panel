import { z } from "zod";

export const userRoleSchema = z.enum(["super_admin", "admin", "doctor"]);
export const userStatusSchema = z.enum([
  "active",
  "inactive",
  "suspended",
  "pending",
]);

const optionalText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum, `Must be ${maximum} characters or fewer`)
    .optional()
    .or(z.literal(""));

export const userFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be 100 characters or fewer"),
  email: z.string().trim().email("Enter a valid email address"),
  role: userRoleSchema,
  status: userStatusSchema,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  organization: optionalText(120),
  specialization: optionalText(120),
});

export const userFiltersSchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().min(5).max(100).default(10),
  search: z.string().trim().max(120).optional(),
  role: userRoleSchema.or(z.literal("all")).default("all"),
  status: userStatusSchema.or(z.literal("all")).default("all"),
  sortBy: z
    .enum(["fullName", "email", "role", "status", "createdAt"])
    .default("createdAt"),
  sortDirection: z.enum(["asc", "desc"]).default("desc"),
});

export type UserFormValues = z.infer<typeof userFormSchema>;
export type UserFiltersValues = z.infer<typeof userFiltersSchema>;
