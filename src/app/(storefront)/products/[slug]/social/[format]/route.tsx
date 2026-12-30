import { getProductBySlug } from "@/lib/products/queries";
import {
  isSocialFormat,
  loadSocialPhoto,
  ProductShareImage,
  socialImageResponse,
} from "@/lib/social-image";

// CODE_GENERATED product social compositions:
// square 1080x1080, portrait 1080x1350, story 1080x1920.
// Built from the product photograph, wordmark, and typography.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; format: string }> },
) {
  const { slug, format } = await params;
  if (!isSocialFormat(format)) {
    return new Response("Not found", { status: 404 });
  }

  const product = await getProductBySlug(slug);
  if (!product || product.status !== "PUBLISHED") {
    return new Response("Not found", { status: 404 });
  }

  const photo = await loadSocialPhoto(product.images[0]?.url);
  return socialImageResponse(
    <ProductShareImage format={format} name={product.name} photo={photo} />,
    format,
  );
}
