import { notFound } from "next/navigation";
import { ProductCard } from "@/components/storefront/product-card";
import { getCategories, getPublishedProducts } from "@/lib/products/queries";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categories = await getCategories();
  const current = categories.find((item) => item.slug === category);
  if (!current) notFound();
  const products = await getPublishedProducts(category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-heading text-4xl">{current.name}</h1>
      <p className="mt-3 max-w-2xl text-espresso/80">{current.description}</p>
      {products.length ? (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              slug={product.slug}
              name={product.name}
              priceCents={product.priceCents}
              inventoryQuantity={product.inventoryQuantity}
              reservedQuantity={product.reservedQuantity}
              fulfillmentTypes={product.fulfillmentTypes}
              imageUrl={product.images[0]?.url}
              imageAlt={product.images[0]?.alt}
            />
          ))}
        </div>
      ) : (
        <p className="mt-10">The shop is still being stocked. Check back soon.</p>
      )}
    </div>
  );
}
