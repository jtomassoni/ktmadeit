import { config } from "dotenv";
import { z } from "zod";

config({ path: ".env.local" });
config({ path: ".env" });

const optionalString = z.string().optional().default("");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.string().default("http://localhost:3000"),
  BUSINESS_NAME: z.string().default("Katie Did"),
  BUSINESS_TIMEZONE: z.string().default("America/Denver"),
  BUSINESS_LAUNCH_DATE: optionalString,
  INITIAL_BUSINESS_MODE: z
    .enum(["PRELAUNCH", "OPEN", "COOKIES_PAUSED", "WOODSHOP_PAUSED", "VACATION"])
    .default("PRELAUNCH"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DATABASE_URL_UNPOOLED: optionalString,
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.string().default("http://localhost:3000"),
  ADMIN_EMAILS: z.string().default(""),
  OWNER_EMAIL: optionalString,
  DEVELOPER_EMAIL: optionalString,
  MAGIC_LINK_EXPIRY_MINUTES: z.coerce.number().default(60),
  ADMIN_SESSION_DURATION_DAYS: z.coerce.number().default(30),
  STRIPE_SECRET_KEY: optionalString,
  STRIPE_WEBHOOK_SECRET: optionalString,
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: z.string().default("Katie Did <hello@ktmadeit.com>"),
  EMAIL_REPLY_TO: optionalString,
  ORDER_NOTIFICATION_EMAILS: optionalString,
  EDITORIAL_REVIEW_EMAIL: optionalString,
  TECHNICAL_ALERT_EMAIL: optionalString,
  DEVELOPMENT_EMAIL_OVERRIDE: optionalString,
  NOTIFICATIONS_ENABLED: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
  DEFAULT_LOW_STOCK_THRESHOLD: z.coerce.number().default(3),
  WEEKLY_SUMMARY_ENABLED: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
  WEEKLY_SUMMARY_DAY: z.string().default("MONDAY"),
  WEEKLY_SUMMARY_HOUR: z.coerce.number().default(8),
  DELIVERY_REMINDERS_ENABLED: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
  OPENAI_API_KEY: optionalString,
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  BLOG_GENERATION_ENABLED: z
    .string()
    .optional()
    .transform((value) => value === "true"),
  BLOG_LAUNCH_ARTICLE_COUNT: z.coerce.number().default(3),
  BLOG_LAUNCH_INTERVAL_DAYS: z.coerce.number().default(7),
  BLOG_PUBLISH_INTERVAL_DAYS: z.coerce.number().default(28),
  BLOG_ARTICLES_PER_CYCLE: z.coerce.number().default(1),
  BLOG_MAX_PENDING_ARTICLES: z.coerce.number().default(3),
  BLOG_MONTHLY_BUDGET_USD: z.coerce.number().default(2),
  BLOG_REQUIRE_APPROVAL: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
  BLOB_READ_WRITE_TOKEN: optionalString,
  SHORT_LINK_BASE_URL: z.string().default("http://localhost:3000"),
  ATTRIBUTION_WINDOW_DAYS: z.coerce.number().default(30),
  GOOGLE_SITE_VERIFICATION: optionalString,
  CRON_SECRET: z.string().default("local-dev-cron-secret"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

function isProductionBuild() {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function loadEnv(): AppEnv {
  const parsed = envSchema.safeParse(process.env);
  if (parsed.success) return parsed.data;

  // Next.js imports route modules while collecting build config. Production
  // secrets are required at runtime, but a missing value should not crash
  // `next build` before Vercel has injected environment variables.
  if (isProductionBuild()) {
    const fallback = envSchema.safeParse({
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL || "postgres://127.0.0.1:5432/ktmadeit",
      BETTER_AUTH_SECRET:
        process.env.BETTER_AUTH_SECRET || "build-time-placeholder-secret-32ch",
    });
    if (fallback.success) return fallback.data;
  }

  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment variables: ${details}`);
}

function getEnv(): AppEnv {
  if (!cachedEnv) cachedEnv = loadEnv();
  return cachedEnv;
}

export const env = new Proxy({} as AppEnv, {
  get(_target, property, receiver) {
    return Reflect.get(getEnv(), property, receiver);
  },
});

export function getAdminEmails(): string[] {
  return env.ADMIN_EMAILS.split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string): boolean {
  return getAdminEmails().includes(email.trim().toLowerCase());
}

export function isProduction(): boolean {
  return env.NODE_ENV === "production";
}

export function hasStripe(): boolean {
  return Boolean(env.STRIPE_SECRET_KEY);
}

export function hasResend(): boolean {
  return Boolean(env.RESEND_API_KEY);
}

export function hasOpenAI(): boolean {
  return Boolean(env.OPENAI_API_KEY);
}

export function hasBlob(): boolean {
  return Boolean(env.BLOB_READ_WRITE_TOKEN);
}
