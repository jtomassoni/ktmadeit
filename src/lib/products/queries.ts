import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  blogPosts,
  blogTopics,
  categories,
  makers,
  productImages,
  products,
  productVariants,
} from "@/db/schema";
import { catalogProductImagePath } from "@/lib/images";

export const COOKIE_CATEGORY_SLUG = "cookies";
export const COOKIE_CATEGORY_ID = "cat_cookies";
const WOOD_CATEGORY_ID = "cat_wood";
const WOOD_ARTICLE_SLUG = "measure-phone-ipad-wooden-recipe-stand";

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
  await ensureShopFoundation();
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
      and(
        eq(products.status, "PUBLISHED"),
        eq(categories.slug, COOKIE_CATEGORY_SLUG),
        categorySlug ? eq(categories.slug, categorySlug) : undefined,
      ),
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
  await ensureShopFoundation();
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

  if (!row || row.category.slug !== COOKIE_CATEGORY_SLUG) return null;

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
      role: "Founder and baker",
      bio: "Katie bakes the cookies.",
    })
    .onConflictDoNothing();

  await db
    .update(makers)
    .set({
      role: "Founder and baker",
      bio: "Katie bakes the cookies.",
      updatedAt: new Date(),
    })
    .where(eq(makers.id, "maker_katie"));

  await db
    .insert(categories)
    .values({
      id: COOKIE_CATEGORY_ID,
      name: "Cookies",
      slug: COOKIE_CATEGORY_SLUG,
      description: "Fresh cookies for local Denver delivery.",
      fulfillmentDefault: "LOCAL_DELIVERY",
      sortOrder: 1,
    })
    .onConflictDoNothing();

  await retireWoodshopCatalog();
}

export async function retireWoodshopCatalog() {
  await db
    .update(categories)
    .set({ isPublished: false, updatedAt: new Date() })
    .where(eq(categories.id, WOOD_CATEGORY_ID));

  await db
    .update(products)
    .set({ status: "ARCHIVED", featured: false, updatedAt: new Date() })
    .where(eq(products.categoryId, WOOD_CATEGORY_ID));

  await db
    .update(blogPosts)
    .set({
      status: "ARCHIVED",
      topicId: null,
      updatedAt: new Date(),
    })
    .where(eq(blogPosts.slug, WOOD_ARTICLE_SLUG));

  await db.delete(blogTopics).where(eq(blogTopics.slug, "woodworking"));
}

export async function getCategories() {
  await ensureShopFoundation();
  return db
    .select()
    .from(categories)
    .where(
      and(eq(categories.isPublished, true), eq(categories.slug, COOKIE_CATEGORY_SLUG)),
    )
    .orderBy(asc(categories.sortOrder));
}

export function availableQuantity(product: {
  inventoryQuantity: number;
  reservedQuantity: number;
}) {
  return Math.max(0, product.inventoryQuantity - product.reservedQuantity);
}
