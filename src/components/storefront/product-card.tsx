import Link from "next/link";
import { PhotoFallback } from "@/components/storefront/photo-fallback";
import { formatUsd } from "@/lib/money";
import { availableQuantity } from "@/lib/products/queries";
import { resolvePublicImage } from "@/lib/images";

type ProductCardProps = {
  slug: string;
  name: string;
  priceCents: number;
  inventoryQuantity: number;
  reservedQuantity: number;
  fulfillmentTypes: string[];
  imageUrl?: string | null;
  imageAlt?: string | null;
};

export function ProductCard(props: ProductCardProps) {
  const available = availableQuantity(props);
  const image = resolvePublicImage(props.imageUrl);
  const fulfillment = props.fulfillmentTypes.includes("LOCAL_DELIVERY")
    ? "Local delivery"
    : "Ships in the US";

  return (
    <article className="flex flex-col gap-3">
      <Link href={`/products/${props.slug}`} className="block">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={props.imageAlt || props.name}
            className="aspect-square w-full object-cover"
          />
        ) : (
          <PhotoFallback label={props.name} />
        )}
      </Link>
      <div>
        <h3 className="font-heading text-xl">
          <Link href={`/products/${props.slug}`}>{props.name}</Link>
        </h3>
        <p className="mt-1 text-sm">{formatUsd(props.priceCents)}</p>
        <p className="text-sm text-espresso/70">
          {available > 0 ? "Available" : "Sold out for now"} · {fulfillment}
        </p>
      </div>
      <Link
        href={`/products/${props.slug}`}
        className="inline-flex h-10 items-center justify-center bg-forest px-4 text-sm text-cream"
      >
        {available > 0 ? "View" : "View details"}
      </Link>
    </article>
  );
}
