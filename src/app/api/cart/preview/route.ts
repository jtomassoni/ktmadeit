import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { COOKIE_CATEGORY_SLUG } from "@/lib/products/queries";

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
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        inArray(products.id, ids),
        eq(products.status, "PUBLISHED"),
        eq(categories.slug, COOKIE_CATEGORY_SLUG),
      ),
    );
  return NextResponse.json({ products: rows });
}
