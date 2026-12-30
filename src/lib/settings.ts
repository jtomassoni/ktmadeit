import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { env } from "@/lib/env";

export type BusinessMode =
  | "PRELAUNCH"
  | "OPEN"
  | "COOKIES_PAUSED"
  | "VACATION";

export type HomepageContent = {
  announcement: string;
  heroSupport: string;
  meetKatie: string;
  meetKatiePhotoUrl: string;
  featuredProductIds: string[];
};

export type DeliverySettings = {
  zipCodes: string[];
  feeCents: number;
  minimumOrderCents: number;
  freeDeliveryThresholdCents: number | null;
  windows: string[];
  blackoutDates: string[];
  dailyCapacity: number;
  leadTimeHours: number;
};

export type ShippingSettings = {
  flatRateCents: number;
  freeShippingThresholdCents: number | null;
  processingDays: number;
};

export type BusinessSettings = {
  mode: BusinessMode;
  launchDate: string;
  contactEmail: string;
  contactPhone: string;
  social: Record<string, string>;
  homepage: HomepageContent;
  delivery: DeliverySettings;
  shipping: ShippingSettings;
  taxRateBps: number;
  cookieSalesEnabled: boolean;
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  mode: env.INITIAL_BUSINESS_MODE,
  launchDate: env.BUSINESS_LAUNCH_DATE,
  contactEmail: "",
  contactPhone: "",
  social: {},
  homepage: {
    announcement: "",
    heroSupport: "Fresh cookies from Katie's kitchen in Denver.",
    meetKatie:
      "Katie bakes the cookies. The name is the short version of the story.",
    meetKatiePhotoUrl: "",
    featuredProductIds: [],
  },
  delivery: {
    zipCodes: [],
    feeCents: 0,
    minimumOrderCents: 0,
    freeDeliveryThresholdCents: null,
    windows: ["Morning", "Afternoon"],
    blackoutDates: [],
    dailyCapacity: 12,
    leadTimeHours: 24,
  },
  shipping: {
    flatRateCents: 0,
    freeShippingThresholdCents: null,
    processingDays: 3,
  },
  taxRateBps: 0,
  cookieSalesEnabled: true,
};

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.query.siteSettings.findFirst({
    where: eq(siteSettings.key, key),
  });
  if (!row) return fallback;
  return row.value as T;
}

export async function setSetting(key: string, value: unknown) {
  await db
    .insert(siteSettings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value, updatedAt: new Date() },
    });
}

function cookiesOnlyCopy(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  return /wood|handmade goods|woodshop/i.test(value) ? fallback : value;
}

function normalizeMode(mode: string | undefined): BusinessMode {
  if (mode === "WOODSHOP_PAUSED") return "OPEN";
  if (
    mode === "PRELAUNCH" ||
    mode === "OPEN" ||
    mode === "COOKIES_PAUSED" ||
    mode === "VACATION"
  ) {
    return mode;
  }
  return DEFAULT_SETTINGS.mode;
}

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const stored = await getSetting<Partial<BusinessSettings> & { mode?: string }>(
    "business",
    {},
  );
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    mode: normalizeMode(stored.mode),
    homepage: {
      ...DEFAULT_SETTINGS.homepage,
      ...stored.homepage,
      heroSupport: cookiesOnlyCopy(
        stored.homepage?.heroSupport,
        DEFAULT_SETTINGS.homepage.heroSupport,
      ),
      meetKatie: cookiesOnlyCopy(
        stored.homepage?.meetKatie,
        DEFAULT_SETTINGS.homepage.meetKatie,
      ),
    },
    delivery: { ...DEFAULT_SETTINGS.delivery, ...stored.delivery },
    shipping: { ...DEFAULT_SETTINGS.shipping, ...stored.shipping },
    social: { ...DEFAULT_SETTINGS.social, ...stored.social },
  };
}

export function canPurchaseCategory(
  mode: BusinessMode,
  categorySlug: string,
): boolean {
  if (mode === "PRELAUNCH" || mode === "VACATION") return false;
  if (categorySlug !== "cookies") return false;
  if (mode === "COOKIES_PAUSED") return false;
  return true;
}

export function checkoutEnabled(mode: BusinessMode): boolean {
  return mode !== "PRELAUNCH" && mode !== "VACATION";
}
