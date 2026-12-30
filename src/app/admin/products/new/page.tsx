import { requireAdmin } from "@/lib/auth/session";
import { ProductEditor } from "@/components/admin/product-editor";
import { db } from "@/db";
import { categories, makers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { COOKIE_CATEGORY_SLUG, ensureShopFoundation } from "@/lib/products/queries";

export default async function NewProductPage() {
  await requireAdmin();
  await ensureShopFoundation();
  const [categoryRows, makerRows] = await Promise.all([
    db.select().from(categories).where(eq(categories.slug, COOKIE_CATEGORY_SLUG)),
    db.select().from(makers),
  ]);
  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-heading text-4xl">Add product</h1>
      <ProductEditor categories={categoryRows} makers={makerRows} />
    </div>
  );
}
