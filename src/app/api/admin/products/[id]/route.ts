import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { productImages, products } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { createId } from "@/lib/ids";
import { dollarsToCents } from "@/lib/money";
import { saveUpload } from "@/lib/uploads";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const form = await request.formData();
  const publish = form.get("publish") === "on";

  await db
    .update(products)
    .set({
      name: String(form.get("name") || ""),
      shortDescription: String(form.get("shortDescription") || ""),
      priceCents: dollarsToCents(String(form.get("price") || "0")),
      inventoryQuantity: Number(form.get("inventoryQuantity") || 0),
      categoryId: "cat_cookies",
      fulfillmentTypes: ["LOCAL_DELIVERY", "MARKET"],
      makerId: String(form.get("makerId") || ""),
      status: publish ? "PUBLISHED" : "DRAFT",
      publishedAt: publish ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(products.id, id));

  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const uploaded = await saveUpload(photo);
    await db.insert(productImages).values({
      id: createId("img"),
      productId: id,
      url: uploaded.url,
      alt: String(form.get("name") || "Product photo"),
    });
  }

  return NextResponse.json({ id });
}
