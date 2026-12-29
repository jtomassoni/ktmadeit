import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";

export const metadata = { title: "Find Us" };

export default async function MarketsPage() {
  const rows = await db
    .select()
    .from(markets)
    .where(eq(markets.status, "CONFIRMED"))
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
              <p className="mt-1 text-sm">{market.venue}</p>
            </Link>
          ))
        ) : (
          <p>No upcoming markets are confirmed yet.</p>
        )}
      </div>
    </div>
  );
}
