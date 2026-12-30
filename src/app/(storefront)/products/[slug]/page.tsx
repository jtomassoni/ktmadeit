import { notFound } from "next/navigation";
import { AddToCart } from "@/components/storefront/add-to-cart";
import { PhotoFallback } from "@/components/storefront/photo-fallback";
import { formatUsd } from "@/lib/money";
import { availableQuantity, getProductBySlug } from "@/lib/products/queries";
import { resolvePublicImage } from "@/lib/images";
import { canPurchaseCategory, getBusinessSettings } from "@/lib/settings";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "PUBLISHED") {
    return { title: "Product" };
  }
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.shortDescription,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "PUBLISHED") notFound();

  const settings = await getBusinessSettings();
  const available = availableQuantity(product);
  const canBuy =
    available > 0 && canPurchaseCategory(settings.mode, product.category.slug);
  const image = resolvePublicImage(product.images[0]?.url);
  const attributes = product.attributes as Record<string, string>;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2">
      <div>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.images[0]?.alt || product.name}
            className="aspect-square w-full object-cover"
          />
        ) : (
          <PhotoFallback label={product.name} />
        )}
      </div>
      <div>
        <p className="text-sm text-espresso/70">
          {product.category.slug === "cookies" ? "Baked by Katie" : "Made by Katie"}
        </p>
        <h1 className="mt-2 font-heading text-4xl">{product.name}</h1>
        <p className="mt-3 text-xl">{formatUsd(product.priceCents)}</p>
        <p className="mt-4 text-espresso/80">{product.shortDescription}</p>
        <div className="mt-6">
          <AddToCart
            productId={product.id}
            disabled={!canBuy}
            disabledLabel={
              available <= 0
                ? "Sold out for now"
                : "Ordering opens when the shop is ready"
            }
            variants={product.variants.map((variant) => ({
              id: variant.id,
              name: variant.name,
            }))}
          />
        </div>
        <div className="mt-8 space-y-3 text-sm leading-6">
          <p>{product.fullDescription}</p>
          {attributes.ingredients ? <p>Ingredients: {attributes.ingredients}</p> : null}
          {attributes.allergens ? <p>Allergens: {attributes.allergens}</p> : null}
          {attributes.woodSpecies ? <p>Wood: {attributes.woodSpecies}</p> : null}
          {attributes.dimensions ? <p>Dimensions: {attributes.dimensions}</p> : null}
        </div>
      </div>
    </div>
  );
}
