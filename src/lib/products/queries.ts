import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  makers,
  productImages,
  products,
  productVariants,
} from "@/db/schema";

export async function getPublishedProducts(categorySlug?: string) {
  const rows = await db
    .select({
      product: products,
      category: categories,
      maker: makers,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .innerJoin(makers, eq(products.makerId, makers.id))
    .where(
      categorySlug
        ? and(eq(products.status, "PUBLISHED"), eq(categories.slug, categorySlug))
        : eq(products.status, "PUBLISHED"),
    )
    .orderBy(desc(products.featured), asc(products.name));

  const ids = rows.map((row) => row.product.id);
  const images = ids.length
    ? await db
        .select()
        .from(productImages)
        .where(inArray(productImages.productId, ids))
        .orderBy(asc(productImages.sortOrder))
    : [];

  return rows.map((row) => ({
    ...row.product,
    category: row.category,
    maker: row.maker,
    images: images.filter((image) => image.productId === row.product.id),
  }));
}

export async function getProductBySlug(slug: string) {
  const [row] = await db
    .select({
      product: products,
      category: categories,
      maker: makers,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .innerJoin(makers, eq(products.makerId, makers.id))
    .where(eq(products.slug, slug))
    .limit(1);

  if (!row) return null;

  const [images, variants] = await Promise.all([
    db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, row.product.id))
      .orderBy(asc(productImages.sortOrder)),
    db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, row.product.id)),
  ]);

  return {
    ...row.product,
    category: row.category,
    maker: row.maker,
    images,
    variants,
  };
}

export async function getFeaturedProducts(ids: string[] = []) {
  const published = await getPublishedProducts();
  if (ids.length) {
    const selected = ids
      .map((id) => published.find((product) => product.id === id))
      .filter(Boolean);
    if (selected.length) return selected as typeof published;
  }
  return published.filter((product) => product.featured).slice(0, 4);
}

export async function getCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isPublished, true))
    .orderBy(asc(categories.sortOrder));
}

export function availableQuantity(product: {
  inventoryQuantity: number;
  reservedQuantity: number;
}) {
  return Math.max(0, product.inventoryQuantity - product.reservedQuantity);
}
