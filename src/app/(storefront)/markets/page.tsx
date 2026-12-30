import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { and, asc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";
import { formatMarketWhen } from "@/lib/markets/shared";

export const metadata = { title: "Find Us" };

async function MarketsList() {
  await connection();
  const rows = await db
    .select()
    .from(markets)
    .where(
      and(
        eq(markets.status, "CONFIRMED"),
        eq(markets.isDemo, false),
        gte(markets.endsAt, new Date()),
      ),
    )
    .orderBy(asc(markets.startsAt));

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-heading text-4xl">Find us around Denver</h1>
      <p className="mt-3 text-espresso/80">
        Craft fairs and markets, listed once they are confirmed.
      </p>
      <div className="mt-8 space-y-4">
        {rows.length ? (
          rows.map((market) => (
            <Link key={market.id} href={`/markets/${market.slug}`} className="block border border-forest/10 p-5">
              <h2 className="font-heading text-2xl">{market.name}</h2>
              <p className="mt-1 text-sm">{formatMarketWhen(market.startsAt, market.endsAt)}</p>
              <p className="mt-1 text-sm">{market.venue}</p>
              {market.offersPickup ? (
                <p className="mt-2 text-sm">Preorder pickup is available for this date.</p>
              ) : null}
            </Link>
          ))
        ) : (
          <p>No upcoming markets are confirmed yet.</p>
        )}
      </div>
    </div>
  );
}

export default function MarketsPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-4xl px-4 py-12">Loading craft fairs...</p>}>
      <MarketsList />
    </Suspense>
  );
}
