import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { MarketEditor } from "@/components/admin/market-editor";
import { MarketSaleForm } from "@/components/admin/market-sale-form";

export default async function EditMarketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [market] = await db.select().from(markets).where(eq(markets.id, id)).limit(1);
  if (!market) notFound();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="font-heading text-4xl">Edit craft fair</h1>
      {market.isDemo ? (
        <p className="mt-3 text-sm text-espresso/70">
          This is development sample data. Do not treat it as a real appearance.
        </p>
      ) : null}
      <MarketEditor
        market={{
          id: market.id,
          name: market.name,
          venue: market.venue,
          address: market.address,
          city: market.city,
          startsAt: market.startsAt.toISOString(),
          endsAt: market.endsAt.toISOString(),
          hours: market.hours,
          boothNumber: market.boothNumber,
          directionsUrl: market.directionsUrl,
          organizerUrl: market.organizerUrl,
          description: market.description,
          status: market.status,
          offersPickup: market.offersPickup,
        }}
      />
      <div className="mt-10 border-t border-forest/10 pt-6">
        <h2 className="font-heading text-2xl">Record a sale</h2>
        <p className="mt-2 text-sm text-espresso/70">
          This is a simple sales log, not a full cash register.
        </p>
        <MarketSaleForm marketId={market.id} />
      </div>
    </div>
  );
}
