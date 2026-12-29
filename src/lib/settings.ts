import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { env } from "@/lib/env";

export type BusinessMode =
  | "PRELAUNCH"
  | "OPEN"
  | "COOKIES_PAUSED"
  | "WOODSHOP_PAUSED"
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
  woodshopSalesEnabled: boolean;
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  mode: env.INITIAL_BUSINESS_MODE,
  launchDate: env.BUSINESS_LAUNCH_DATE,
  contactEmail: "",
  contactPhone: "",
  social: {},
  homepage: {
    announcement: "",
    heroSupport:
      "Fresh cookies, handmade goods, and a few other things we thought you'd like.",
    meetKatie:
      "Katie bakes the cookies. James makes the wooden goods. The name is the short version of the story.",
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
  woodshopSalesEnabled: true,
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

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const stored = await getSetting<Partial<BusinessSettings>>("business", {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    homepage: { ...DEFAULT_SETTINGS.homepage, ...stored.homepage },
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
  if (mode === "COOKIES_PAUSED" && categorySlug === "cookies") return false;
  if (mode === "WOODSHOP_PAUSED" && categorySlug === "woodworking") return false;
  return true;
}

export function checkoutEnabled(mode: BusinessMode): boolean {
  return mode !== "PRELAUNCH" && mode !== "VACATION";
}
