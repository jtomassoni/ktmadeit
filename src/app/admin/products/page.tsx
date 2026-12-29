import Link from "next/link";
import { db } from "@/db";
import { products } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { formatUsd } from "@/lib/money";

export default async function AdminProductsPage() {
  await requireAdmin();
  const rows = await db.select().from(products);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-4xl">Products</h1>
        <Link href="/admin/products/new" className="bg-forest px-4 py-2 text-cream">
          Add product
        </Link>
      </div>
      <div className="mt-6 space-y-3">
        {rows.map((product) => (
          <Link
            key={product.id}
            href={`/admin/products/${product.id}`}
            className="flex items-center justify-between border border-forest/10 p-4"
          >
            <span>{product.name}</span>
            <span className="text-sm">
              {formatUsd(product.priceCents)} · {product.status} · {product.inventoryQuantity} left
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
