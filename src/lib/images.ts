import { existsSync } from "node:fs";
import path from "node:path";

export const MEET_KATIE_PHOTO = "/images/homepage/meet-katie.webp";

export function publicImageExists(relativePath: string): boolean {
  const cleaned = relativePath.replace(/^\//, "");
  return existsSync(path.join(process.cwd(), "public", cleaned));
}

export function resolvePublicImage(relativePath: string | null | undefined) {
  if (!relativePath) return null;
  if (relativePath.startsWith("http") || relativePath.startsWith("/uploads/")) {
    return relativePath;
  }
  const cleaned = relativePath.replace(/^\//, "");
  return publicImageExists(cleaned) ? `/${cleaned}` : null;
}

export function resolveMeetKatiePhoto(photoUrl?: string | null) {
  return resolvePublicImage(photoUrl) || resolvePublicImage(MEET_KATIE_PHOTO);
}

const PRODUCT_IMAGE_ALIASES: Record<string, string> = {
  "chocolate-chip-cookie": "/images/products/chocolate-chip-single.webp",
  "chocolate-chip-half-dozen": "/images/products/chocolate-chip-half-dozen.webp",
  "chocolate-chip-dozen": "/images/products/chocolate-chip-dozen.webp",
  "snickerdoodle-cookie": "/images/products/snickerdoodle-single.webp",
  "snickerdoodle-half-dozen": "/images/products/snickerdoodle-half-dozen.webp",
  "snickerdoodle-dozen": "/images/products/snickerdoodle-dozen.webp",
  "holiday-cookie-bundle": "/images/products/product-holiday-bundle-main.webp",
  "gingerbread-man-cookie": "/images/products/product-gingerbread-man-main.webp",
  "snowflake-cookie": "/images/products/product-snowflake-main.webp",
  "santa-cookie": "/images/products/product-santa-main.webp",
  "pink-ornament-cookie": "/images/products/product-pink-ornament-main.webp",
  "green-ornament-cookie": "/images/products/product-green-ornament-main.webp",
};

export function catalogProductImagePath(product: {
  sku: string;
  slug: string;
  categorySlug?: string | null;
}) {
  const slug = product.slug.toLowerCase();
  const candidates = [
    PRODUCT_IMAGE_ALIASES[slug],
    `/images/products/product-${product.sku.toLowerCase()}-main.webp`,
    `/images/products/product-${slug}-main.webp`,
    `/images/products/${slug}.webp`,
  ].filter((candidate): candidate is string => Boolean(candidate));

  if (slug.includes("spatula")) {
    candidates.push(
      "/images/editorial/lifestyle-spatula.webp",
      "/images/placeholders/product-clean-template.webp",
    );
  } else if (slug.includes("phone")) {
    candidates.push("/images/editorial/lifestyle-phone-stand.webp");
  } else if (slug.includes("tablet")) {
    candidates.push("/images/editorial/lifestyle-tablet-stand.webp");
  }

  for (const candidate of candidates) {
    if (resolvePublicImage(candidate)) return candidate;
  }
  return null;
}
