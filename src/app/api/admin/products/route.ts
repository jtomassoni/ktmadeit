import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { createId, createSku, slugify } from "@/lib/ids";
import { dollarsToCents } from "@/lib/money";
import { COOKIE_CATEGORY_ID, ensureShopFoundation } from "@/lib/products/queries";
import { saveUpload } from "@/lib/uploads";
import { productImages } from "@/db/schema";

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureShopFoundation();
  const form = await request.formData();
  const name = String(form.get("name") || "");
  const makerId = String(form.get("makerId") || "");
  const id = createId("prd");
  const publish = form.get("publish") === "on";

  await db.insert(products).values({
    id,
    name,
    slug: slugify(name),
    sku: createSku("CK"),
    shortDescription: String(form.get("shortDescription") || ""),
    fullDescription: String(form.get("shortDescription") || ""),
    makerId,
    categoryId: COOKIE_CATEGORY_ID,
    priceCents: dollarsToCents(String(form.get("price") || "0")),
    inventoryQuantity: Number(form.get("inventoryQuantity") || 0),
    fulfillmentTypes: ["LOCAL_DELIVERY", "MARKET"],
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
