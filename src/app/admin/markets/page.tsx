import { db } from "@/db";
import { markets } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { MarketSaleForm } from "@/components/admin/market-sale-form";

export default async function AdminMarketsPage() {
  await requireAdmin();
  const rows = await db.select().from(markets);
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-heading text-4xl">Markets</h1>
      <div className="mt-6 space-y-4">
        {rows.map((market) => (
          <div key={market.id} className="border border-forest/10 p-4">
            <p>{market.name}</p>
            <p className="text-sm">{market.status}</p>
            <MarketSaleForm marketId={market.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
