import { ProductCard } from "@/components/storefront/product-card";
import { getPublishedProducts } from "@/lib/products/queries";

export const metadata = { title: "Shop" };

export default async function ShopPage() {
  const products = await getPublishedProducts();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-heading text-4xl">Shop</h1>
      <p className="mt-3 max-w-2xl text-espresso/80">
        Cookies from Katie&apos;s kitchen and useful things from James&apos;s woodshop.
      </p>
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
    </div>
  );
}
