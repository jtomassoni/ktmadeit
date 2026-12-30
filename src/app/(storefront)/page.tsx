import Link from "next/link";
import { connection } from "next/server";
import { PhotoFallback } from "@/components/storefront/photo-fallback";
import { ProductCard } from "@/components/storefront/product-card";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import { getFeaturedProducts } from "@/lib/products/queries";
import { getBusinessSettings, checkoutEnabled } from "@/lib/settings";
import { resolveMeetKatiePhoto, resolvePublicImage } from "@/lib/images";
import { db } from "@/db";
import { blogPosts, markets } from "@/db/schema";
import { and, asc, desc, eq, gte } from "drizzle-orm";

export default async function HomePage() {
  await connection();
  const settings = await getBusinessSettings();
  const featured = await getFeaturedProducts(settings.homepage.featuredProductIds);
  const upcomingMarkets = await db
    .select()
    .from(markets)
    .where(
      and(
        eq(markets.status, "CONFIRMED"),
        eq(markets.isDemo, false),
        gte(markets.endsAt, new Date()),
      ),
    )
    .orderBy(asc(markets.startsAt))
    .limit(3);
  const articles = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.status, "PUBLISHED"))
    .orderBy(desc(blogPosts.publishedAt))
    .limit(3);

  const hero = resolvePublicImage("/images/homepage/home-counter-wide.webp");
  const cookiesCat = resolvePublicImage("/images/categories/category-cookies.webp");
  const woodCat = resolvePublicImage("/images/categories/category-woodshop.webp");
  const katiePhoto = resolveMeetKatiePhoto(settings.homepage.meetKatiePhotoUrl);
  const canShop = checkoutEnabled(settings.mode);

  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
        <div>
          <p className="text-sm tracking-[0.2em] text-forest uppercase">
            Made in Denver, Colorado
          </p>
          <h1 className="mt-4 font-heading text-5xl leading-tight md:text-6xl">
            Who made that?
            <br />
            Katie Did.
          </h1>
          <p className="mt-5 max-w-md text-lg text-espresso/80">
            {settings.homepage.heroSupport}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop/cookies"
              className="inline-flex h-11 items-center bg-forest px-5 text-cream"
            >
              {canShop ? "Shop Cookies" : "See the cookies"}
            </Link>
            <Link
              href="/shop/woodworking"
              className="inline-flex h-11 items-center border border-forest px-5"
            >
              Shop Handmade Goods
            </Link>
          </div>
        </div>
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hero}
            alt="Cookies on a kitchen counter"
            className="aspect-[16/9] w-full object-cover"
          />
        ) : (
          <PhotoFallback label="Fresh out of the oven" ratio="hero" />
        )}
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-16 md:grid-cols-2">
        <Link href="/shop/cookies" className="block">
          {cookiesCat ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cookiesCat} alt="Freshly baked cookies" className="aspect-[3/2] w-full object-cover" />
          ) : (
            <PhotoFallback label="Freshly Baked" ratio="landscape" />
          )}
          <h2 className="mt-4 font-heading text-3xl">Freshly Baked</h2>
        </Link>
        <Link href="/shop/woodworking" className="block">
          {woodCat ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={woodCat} alt="Woodshop goods" className="aspect-[3/2] w-full object-cover" />
          ) : (
            <PhotoFallback label="From the Woodshop" ratio="landscape" />
          )}
          <h2 className="mt-4 font-heading text-3xl">From the Woodshop</h2>
        </Link>
      </section>

      {featured.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <h2 className="font-heading text-3xl">Featured</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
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
        </section>
      ) : null}

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 className="font-heading text-3xl">Meet Katie</h2>
            <p className="mt-4 max-w-lg text-espresso/80">{settings.homepage.meetKatie}</p>
            <Link href="/about" className="mt-6 inline-block underline">
              Our story
            </Link>
          </div>
          {katiePhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={katiePhoto}
              alt="Placeholder portrait"
              className="aspect-[4/5] w-full object-cover"
            />
          ) : (
            <PhotoFallback label="Katie Did" ratio="portrait" />
          )}
        </div>
      </section>

      {upcomingMarkets.length ? (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-heading text-3xl">Find us around Denver</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {upcomingMarkets.map((market) => (
              <Link key={market.id} href={`/markets/${market.slug}`} className="border border-forest/10 p-5">
                <p className="text-sm text-espresso/70">
                  {market.startsAt.toLocaleDateString("en-US", {
                    timeZone: "America/Denver",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <h3 className="mt-2 font-heading text-2xl">{market.name}</h3>
                <p className="mt-2 text-sm">{market.venue}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {articles.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <h2 className="font-heading text-3xl">From the journal</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {articles.map((article) => (
              <Link key={article.id} href={`/blog/${article.slug}`}>
                <h3 className="font-heading text-2xl">{article.title}</h3>
                <p className="mt-2 text-sm text-espresso/70">{article.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="border-t border-forest/10">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-heading text-3xl">A note now and then</h2>
          <p className="mt-3 max-w-xl text-espresso/80">
            Occasional news about cookies, markets, and new things from the woodshop.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
