import { NextResponse } from "next/server";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    items?: Array<{ productId: string }>;
  };
  const ids = [...new Set((body.items || []).map((item) => item.productId))];
  if (!ids.length) return NextResponse.json({ products: [] });
  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      priceCents: products.priceCents,
      fulfillmentTypes: products.fulfillmentTypes,
    })
    .from(products)
    .where(inArray(products.id, ids));
  return NextResponse.json({ products: rows });
}
