import { getProductBySlug } from "@/lib/products/queries";
import {
  loadSocialPhoto,
  ProductShareImage,
  SOCIAL_SIZES,
  socialImageResponse,
} from "@/lib/social-image";

// CODE_GENERATED: product Open Graph image.
// Compose from the product photograph, wordmark, and typography.
// Do not use paid AI image generation.
export const alt = "Katie Did product";
export const size = SOCIAL_SIZES.og;
export const contentType = "image/png";

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const photo = await loadSocialPhoto(product?.images[0]?.url);

  return socialImageResponse(
    <ProductShareImage
      format="og"
      name={product?.name || "Katie Did"}
      photo={photo}
    />,
    "og",
  );
}
