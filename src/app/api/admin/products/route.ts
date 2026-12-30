import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { createId, createSku, slugify } from "@/lib/ids";
import { dollarsToCents } from "@/lib/money";
import { ensureShopFoundation } from "@/lib/products/queries";
import { saveUpload } from "@/lib/uploads";
import { eq } from "drizzle-orm";
import { productImages } from "@/db/schema";

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureShopFoundation();
  const form = await request.formData();
  const name = String(form.get("name") || "");
  const categoryId = String(form.get("categoryId") || "");
  const makerId = String(form.get("makerId") || "");
  const [category] = await db.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
  const id = createId("prd");
  const publish = form.get("publish") === "on";

  await db.insert(products).values({
    id,
    name,
    slug: slugify(name),
    sku: createSku(category?.slug === "cookies" ? "CK" : "WD"),
    shortDescription: String(form.get("shortDescription") || ""),
    fullDescription: String(form.get("shortDescription") || ""),
    makerId,
    categoryId,
    priceCents: dollarsToCents(String(form.get("price") || "0")),
    inventoryQuantity: Number(form.get("inventoryQuantity") || 0),
    fulfillmentTypes:
      category?.slug === "cookies" ? ["LOCAL_DELIVERY", "MARKET"] : ["SHIPPING", "MARKET"],
    status: publish ? "PUBLISHED" : "DRAFT",
    publishedAt: publish ? new Date() : null,
  });

  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const uploaded = await saveUpload(photo);
    await db.insert(productImages).values({
      id: createId("img"),
      productId: id,
      url: uploaded.url,
      alt: name,
    });
  }

  return NextResponse.json({ id });
}
