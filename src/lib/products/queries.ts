import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  makers,
  productImages,
  products,
  productVariants,
} from "@/db/schema";
import { catalogProductImagePath } from "@/lib/images";

type ProductImageRow = typeof productImages.$inferSelect;

function withCatalogImages<
  T extends {
    id: string;
    sku: string;
    slug: string;
    name: string;
    category: { slug: string };
    images: ProductImageRow[];
  },
>(product: T): T {
  if (product.images.length) return product;
  const url = catalogProductImagePath({
    sku: product.sku,
    slug: product.slug,
    categorySlug: product.category.slug,
  });
  if (!url) return product;

  const now = new Date(0);
  return {
    ...product,
    images: [
      {
        id: `fallback_${product.id}`,
        productId: product.id,
        url,
        alt: product.name,
        sortOrder: 0,
        focalX: 50,
        focalY: 50,
        width: null,
        height: null,
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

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

  return rows.map((row) =>
    withCatalogImages({
      ...row.product,
      category: row.category,
      maker: row.maker,
      images: images.filter((image) => image.productId === row.product.id),
    }),
  );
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
    ...withCatalogImages({
      ...row.product,
      category: row.category,
      maker: row.maker,
      images,
    }),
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

  const featured = published.filter((product) => product.featured);
  const bundle = featured.find((product) => product.slug === "holiday-cookie-bundle");
  const cookieRest = featured.filter(
    (product) =>
      product.slug !== "holiday-cookie-bundle" && product.category.slug === "cookies",
  );
  const otherRest = featured.filter(
    (product) =>
      product.slug !== "holiday-cookie-bundle" && product.category.slug !== "cookies",
  );
  return [...(bundle ? [bundle] : []), ...cookieRest, ...otherRest].slice(0, 4);
}

export async function ensureShopFoundation() {
  await db
    .insert(makers)
    .values({
      id: "maker_katie",
      name: "Katie",
      slug: "katie",
      role: "Founder, baker, and woodworker",
      bio: "Katie bakes the cookies and makes the wooden goods.",
    })
    .onConflictDoNothing();

  await db
    .insert(categories)
    .values([
      {
        id: "cat_cookies",
        name: "Cookies",
        slug: "cookies",
        description: "Fresh cookies for local Denver delivery.",
        fulfillmentDefault: "LOCAL_DELIVERY",
        sortOrder: 1,
      },
      {
        id: "cat_wood",
        name: "Handmade Goods",
        slug: "woodworking",
        description: "Wooden kitchen goods made in Denver.",
        fulfillmentDefault: "SHIPPING",
        sortOrder: 2,
      },
    ])
    .onConflictDoNothing();
}

export async function getCategories() {
  await ensureShopFoundation();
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
