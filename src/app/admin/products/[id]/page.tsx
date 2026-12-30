import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, makers, products } from "@/db/schema";
import { ProductEditor } from "@/components/admin/product-editor";
import { requireAdmin } from "@/lib/auth/session";
import { COOKIE_CATEGORY_SLUG, ensureShopFoundation } from "@/lib/products/queries";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  await ensureShopFoundation();
  const { id } = await params;
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!product || product.status === "ARCHIVED") notFound();
  const [categoryRows, makerRows] = await Promise.all([
    db.select().from(categories).where(eq(categories.slug, COOKIE_CATEGORY_SLUG)),
    db.select().from(makers),
  ]);
  if (!categoryRows.some((category) => category.id === product.categoryId)) notFound();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-heading text-4xl">Edit product</h1>
      <ProductEditor categories={categoryRows} makers={makerRows} product={product} />
      {/* CODE_GENERATED share images are composed by the app. No AI image model is needed. */}
      <div className="mt-8 space-y-2 text-sm">
        <p>Share images</p>
        <a className="block underline" href={`/products/${product.slug}/social/og`}>
          Link preview
        </a>
        <a className="block underline" href={`/products/${product.slug}/social/square`}>
          Square
        </a>
        <a className="block underline" href={`/products/${product.slug}/social/portrait`}>
          Portrait
        </a>
        <a className="block underline" href={`/products/${product.slug}/social/story`}>
          Story
        </a>
      </div>
    </div>
  );
}
