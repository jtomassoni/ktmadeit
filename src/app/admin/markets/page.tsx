import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { formatMarketWhen } from "@/lib/markets/shared";

export default async function AdminMarketsPage() {
  await requireAdmin();
  const rows = await db.select().from(markets).orderBy(asc(markets.startsAt));
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-4xl">Craft fairs</h1>
        <Link href="/admin/markets/new" className="bg-forest px-4 py-2 text-cream">
          Add craft fair
        </Link>
      </div>
      <div className="mt-6 space-y-3">
        {rows.length ? (
          rows.map((market) => (
            <Link
              key={market.id}
              href={`/admin/markets/${market.id}`}
              className="block border border-forest/10 p-4"
            >
              <p>{market.name}</p>
              <p className="text-sm">
                {market.status}
                {market.offersPickup ? " · Pickup offered" : " · Pickup off"}
                {market.isDemo ? " · Development sample" : ""}
              </p>
              <p className="text-sm text-espresso/70">
                {formatMarketWhen(market.startsAt, market.endsAt)}
                {market.venue ? ` · ${market.venue}` : ""}
              </p>
            </Link>
          ))
        ) : (
          <p>No craft fairs yet. Add one when a date is scheduled.</p>
        )}
      </div>
    </div>
  );
}
