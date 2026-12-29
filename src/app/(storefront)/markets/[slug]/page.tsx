import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { markets } from "@/db/schema";

export default async function MarketDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [market] = await db.select().from(markets).where(eq(markets.slug, slug)).limit(1);
  if (!market || market.status === "DRAFT") notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-heading text-4xl">{market.name}</h1>
      <p className="mt-3">{market.venue}</p>
      <p className="mt-1 text-sm text-espresso/70">{market.address}</p>
      <p className="mt-4">{market.description}</p>
      {market.hours ? <p className="mt-4">Hours: {market.hours}</p> : null}
      {market.boothNumber ? <p>Booth: {market.boothNumber}</p> : null}
    </article>
  );
}
