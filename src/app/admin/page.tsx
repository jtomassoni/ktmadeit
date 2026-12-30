import Link from "next/link";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { categories, orders, products } from "@/db/schema";
import { COOKIE_CATEGORY_SLUG } from "@/lib/products/queries";
import { requireAdmin } from "@/lib/auth/session";
import { formatUsd } from "@/lib/money";
import { getBusinessSettings } from "@/lib/settings";

export default async function AdminHomePage() {
  await requireAdmin();
  const settings = await getBusinessSettings();
  const paidOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.status, "PAID"))
    .orderBy(desc(orders.createdAt));
  const lowStock = (
    await db
      .select({ product: products })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(eq(categories.slug, COOKIE_CATEGORY_SLUG), ne(products.status, "ARCHIVED")),
      )
  ).map((row) => row.product);
  const revenue = paidOrders.reduce((sum, order) => sum + order.totalCents, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-heading text-4xl">Overview</h1>
      <p className="mt-2 text-sm">Mode: {settings.mode}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-forest/10 p-4">
          <p className="text-sm">Paid orders</p>
          <p className="font-heading text-3xl">{paidOrders.length}</p>
        </div>
        <div className="border border-forest/10 p-4">
          <p className="text-sm">Revenue</p>
          <p className="font-heading text-3xl">{formatUsd(revenue)}</p>
        </div>
        <div className="border border-forest/10 p-4">
          <p className="text-sm">Low stock</p>
          <p className="font-heading text-3xl">
            {lowStock.filter((product) => product.inventoryQuantity <= product.lowStockThreshold).length}
          </p>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/products/new" className="bg-forest px-4 py-2 text-cream">
          Quick add product
        </Link>
        <Link href="/admin/inventory" className="border border-forest px-4 py-2">
          Quick restock
        </Link>
      </div>
    </div>
  );
}
