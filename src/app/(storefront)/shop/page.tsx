import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/storefront/product-card";
import { ShopSearchForm } from "@/components/storefront/shop-search-form";
import { getPublishedProducts } from "@/lib/products/queries";
import {
  articleMatchesQuery,
  normalizeSearchQuery,
  productMatchesQuery,
} from "@/lib/search";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const metadata = { title: "Shop" };

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-heading text-4xl">Shop</h1>
      <p className="mt-3 max-w-2xl text-espresso/80">
        Cookies from Katie&apos;s kitchen and handmade wooden goods.
      </p>
      <Suspense fallback={<p className="mt-8">Loading the shop…</p>}>
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ShopResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = normalizeSearchQuery(q);
  const [allProducts, posts] = await Promise.all([
    getPublishedProducts(),
    query
      ? db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.status, "PUBLISHED"))
          .orderBy(desc(blogPosts.publishedAt))
      : Promise.resolve([]),
  ]);
  const products = allProducts.filter((product) =>
    productMatchesQuery(product, query),
  );
  const articles = posts.filter((post) => articleMatchesQuery(post, query));

  return (
    <>
      <div className="mt-8 max-w-xl">
        <ShopSearchForm defaultQuery={query} />
      </div>
      {query ? (
        <p className="mt-6 text-sm text-espresso/70">
          Results for &ldquo;{query}&rdquo;
        </p>
      ) : null}
      {products.length ? (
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
      ) : (
        <p className="mt-10">
          {query
            ? "Nothing in the shop matched that search."
            : "The shop is still being stocked. Check back soon."}
        </p>
      )}
      {query && articles.length ? (
        <section className="mt-16 max-w-3xl">
          <h2 className="font-heading text-3xl">From the journal</h2>
          <div className="mt-6 space-y-6">
            {articles.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="block">
                <h3 className="font-heading text-2xl">{post.title}</h3>
                <p className="mt-2 text-espresso/75">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
