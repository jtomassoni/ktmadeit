import { and, asc, eq, gte, ne } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";
import { slugify } from "@/lib/ids";
import {
  formatDenverDateTimeLocal,
  formatMarketWhen,
  isPickupMarket,
  type MarketRecordLike,
  type PickupMarket,
} from "@/lib/markets/shared";

export {
  MARKET_STATUSES,
  MARKET_TIME_ZONE,
  formatDenverDateTimeLocal,
  formatMarketWhen,
  isMarketStatus,
  isPickupMarket,
  parseDenverDateTimeLocal,
  parseMarketInput,
  type MarketInput,
  type MarketStatus,
  type PickupMarket,
} from "@/lib/markets/shared";

export type MarketRecord = typeof markets.$inferSelect;

export async function uniqueMarketSlug(name: string, excludeId?: string) {
  const base = slugify(name) || "craft-fair";
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const slug = attempt === 0 ? base : `${base}-${attempt + 1}`;
    const [existing] = await db
      .select({ id: markets.id })
      .from(markets)
      .where(excludeId ? and(eq(markets.slug, slug), ne(markets.id, excludeId)) : eq(markets.slug, slug))
      .limit(1);
    if (!existing) return slug;
  }
  throw new Error("Could not create a unique URL for this craft fair.");
}

export async function listPickupMarkets(now = new Date()): Promise<PickupMarket[]> {
  const rows = await db
    .select()
    .from(markets)
    .where(
      and(
        eq(markets.status, "CONFIRMED"),
        eq(markets.offersPickup, true),
        eq(markets.isDemo, false),
        gte(markets.endsAt, now),
      ),
    )
    .orderBy(asc(markets.startsAt));

  return rows.map((market) => ({
    id: market.id,
    name: market.name,
    slug: market.slug,
    venue: market.venue,
    address: market.address,
    city: market.city,
    startsAt: market.startsAt.toISOString(),
    endsAt: market.endsAt.toISOString(),
    hours: market.hours,
    boothNumber: market.boothNumber,
    label: `${market.name} · ${formatMarketWhen(market.startsAt, market.endsAt)}`,
  }));
}

export async function getPickupMarket(id: string, now = new Date()) {
  const [market] = await db.select().from(markets).where(eq(markets.id, id)).limit(1);
  if (!market || !isPickupMarket(market, now)) return null;
  return market;
}

export function marketPickupSnapshot(market: MarketRecord | MarketRecordLike) {
  const place = [market.venue, market.address, market.city].filter(Boolean).join(", ");
  const booth = market.boothNumber ? ` Booth ${market.boothNumber}.` : "";
  const hours = market.hours ? ` Hours: ${market.hours}.` : "";
  return {
    addressLine1: market.address || market.venue,
    city: market.city,
    deliveryDate: formatDenverDateTimeLocal(market.startsAt).slice(0, 10),
    deliveryWindow: formatMarketWhen(market.startsAt, market.endsAt),
    instructions: `Pickup at ${market.name}, ${place}.${booth}${hours}`.trim(),
  };
}
