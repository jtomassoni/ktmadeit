import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { shortLinkEvents, shortLinks } from "@/db/schema";
import { createId } from "@/lib/ids";
import { hashVisitor } from "@/lib/crypto";

const RESERVED = new Set(["admin", "api", "shop", "cart", "checkout", "blog"]);

export async function ensureShortLink(options: {
  kind: "PRODUCT" | "ARTICLE" | "MARKET" | "CAMPAIGN";
  alias: string;
  destinationPath: string;
  entityId?: string;
}) {
  const alias = options.alias.toLowerCase();
  if (RESERVED.has(alias)) throw new Error("That alias is reserved");
  const existing = await db
    .select()
    .from(shortLinks)
    .where(and(eq(shortLinks.kind, options.kind), eq(shortLinks.alias, alias)))
    .limit(1);
  if (existing[0]) return existing[0];
  const [created] = await db
    .insert(shortLinks)
    .values({
      id: createId("lnk"),
      alias,
      kind: options.kind,
      destinationPath: options.destinationPath,
      entityId: options.entityId,
    })
    .returning();
  return created;
}

export async function resolveShortLink(
  kind: "PRODUCT" | "ARTICLE" | "MARKET" | "CAMPAIGN",
  alias: string,
) {
  const [link] = await db
    .select()
    .from(shortLinks)
    .where(and(eq(shortLinks.kind, kind), eq(shortLinks.alias, alias.toLowerCase())))
    .limit(1);
  if (!link || !link.isActive) return null;
  if (!link.destinationPath.startsWith("/")) return null;
  return link;
}

export async function recordShortLinkEvent(options: {
  shortLinkId: string;
  destinationPath: string;
  ip?: string | null;
  userAgent?: string | null;
  referrer?: string | null;
}) {
  const ua = options.userAgent || "";
  const isBot = /bot|crawler|preview|slack|facebook|whatsapp/i.test(ua);
  await db.insert(shortLinkEvents).values({
    id: createId("evt"),
    shortLinkId: options.shortLinkId,
    destinationPath: options.destinationPath,
    visitorHash: options.ip ? hashVisitor(options.ip) : null,
    referrerDomain: options.referrer ? safeHost(options.referrer) : null,
    isBot,
  });
}

function safeHost(value: string) {
  try {
    return new URL(value).hostname;
  } catch {
    return null;
  }
}
