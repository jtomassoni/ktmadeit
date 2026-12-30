import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";
import { formatMarketWhen, isPickupMarket } from "@/lib/markets/shared";

async function MarketDetail({ slug }: { slug: string }) {
  await connection();
  const [market] = await db.select().from(markets).where(eq(markets.slug, slug)).limit(1);
  if (!market || market.status === "DRAFT" || market.isDemo) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">{market.name}</h1>
      <p className="mt-3">{formatMarketWhen(market.startsAt, market.endsAt)}</p>
      <p className="mt-3">{market.venue}</p>
      <p className="mt-1 text-sm text-espresso/70">
        {[market.address, market.city].filter(Boolean).join(", ")}
      </p>
      <p className="mt-4">{market.description}</p>
      {market.hours ? <p className="mt-4">Hours: {market.hours}</p> : null}
      {market.boothNumber ? <p>Booth: {market.boothNumber}</p> : null}
      {isPickupMarket(market) ? (
        <p className="mt-4">You can choose this craft fair as a pickup option at checkout.</p>
      ) : null}
    </article>
  );
}

export default async function MarketDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-4 py-12">Loading craft fair...</p>}>
      <MarketDetail slug={slug} />
    </Suspense>
  );
}
