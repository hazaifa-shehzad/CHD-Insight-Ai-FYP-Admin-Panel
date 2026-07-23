import { z } from "zod";

const apiOrigin = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

const clientEnvSchema = z.object({
  NEXT_PUBLIC_ADMIN_API_URL: z
    .string()
    .min(1)
    .default(apiOrigin ? `${apiOrigin}/api/v1` : "/api/v1"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("CHD Insight AI Admin"),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  NEXT_PUBLIC_API_TIMEOUT_MS: z.coerce.number().int().positive().default(20_000),
});

const parsedClientEnv = clientEnvSchema.safeParse({
  NEXT_PUBLIC_ADMIN_API_URL: process.env.NEXT_PUBLIC_ADMIN_API_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_TIMEOUT_MS: process.env.NEXT_PUBLIC_API_TIMEOUT_MS,
});

if (!parsedClientEnv.success) {
  throw new Error(
    `Invalid public environment variables: ${parsedClientEnv.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join(", ")}`,
  );
}

export const env = parsedClientEnv.data;
