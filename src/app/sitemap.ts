import type { MetadataRoute } from "next";
import { getPublishedProducts } from "@/lib/products/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const products = await getPublishedProducts();
  return [
    "",
    "/shop",
    "/shop/cookies",
    "/shop/woodworking",
    "/about",
    "/markets",
    "/blog",
    "/denver-cookie-delivery",
    "/delivery",
    "/shipping",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
    "/returns",
    "/accessibility",
    ...products.map((product) => `/products/${product.slug}`),
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
