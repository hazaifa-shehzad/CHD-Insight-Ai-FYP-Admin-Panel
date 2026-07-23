import { env } from "@/config/env";

export const siteConfig = {
  name: env.NEXT_PUBLIC_APP_NAME,
  shortName: "CHD Admin",
  description:
    "Secure administration workspace for CHD Insight AI clinical operations.",
  url: env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  supportEmail: "support@chdinsight.ai",
} as const;

export type SiteConfig = typeof siteConfig;
