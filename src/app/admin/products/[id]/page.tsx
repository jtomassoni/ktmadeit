import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, makers, products } from "@/db/schema";
import { ProductEditor } from "@/components/admin/product-editor";
import { requireAdmin } from "@/lib/auth/session";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!product) notFound();
  const [categoryRows, makerRows] = await Promise.all([
    db.select().from(categories),
    db.select().from(makers),
  ]);

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-heading text-4xl">Edit product</h1>
      <ProductEditor categories={categoryRows} makers={makerRows} product={product} />
    </div>
  );
}
