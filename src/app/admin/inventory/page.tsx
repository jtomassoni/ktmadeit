import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { RestockForm } from "@/components/admin/restock-form";
import { requireAdmin } from "@/lib/auth/session";
import { COOKIE_CATEGORY_SLUG } from "@/lib/products/queries";

export default async function InventoryPage() {
  await requireAdmin();
  const rows = await db
    .select({ product: products })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(eq(categories.slug, COOKIE_CATEGORY_SLUG), ne(products.status, "ARCHIVED")),
    );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-heading text-4xl">Inventory</h1>
      <div className="mt-6 space-y-4">
        {rows.map(({ product }) => (
          <div key={product.id} className="border border-forest/10 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p>{product.name}</p>
                <p className="text-sm text-espresso/70">
                  Available {product.inventoryQuantity - product.reservedQuantity} · Reserved {product.reservedQuantity}
                </p>
              </div>
              {product.inventoryQuantity <= product.lowStockThreshold ? (
                <span className="text-sm text-terracotta">Low stock</span>
              ) : null}
            </div>
            <RestockForm productId={product.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
