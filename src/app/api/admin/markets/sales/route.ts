import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { marketSaleItems, marketSales, products } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth/session";
import { createId } from "@/lib/ids";

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const [product] = await db.select().from(products).where(eq(products.id, body.productId)).limit(1);
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const saleId = createId("sale");
  const total = product.priceCents * body.quantity;
  await db.insert(marketSales).values({
    id: saleId,
    marketId: body.marketId,
    administratorId: session.user.id,
    paymentMethod: body.paymentMethod,
    subtotalCents: total,
    totalCents: total,
    idempotencyKey: body.idempotencyKey,
  });
  await db.insert(marketSaleItems).values({
    id: createId("sli"),
    saleId,
    productId: product.id,
    makerId: product.makerId,
    name: product.name,
    quantity: body.quantity,
    unitPriceCents: product.priceCents,
  });
  await db
    .update(products)
    .set({
      inventoryQuantity: Math.max(0, product.inventoryQuantity - body.quantity * product.inventoryUnitsPerSale),
      updatedAt: new Date(),
    })
    .where(eq(products.id, product.id));

  return NextResponse.json({ ok: true });
}
