import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { hashToken } from "@/lib/crypto";
import { formatUsd } from "@/lib/money";

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; token?: string; local?: string }>;
}) {
  const params = await searchParams;
  if (!params.order || !params.token) {
    return <p className="px-4 py-12">Missing order details.</p>;
  }
  const [order] = await db.select().from(orders).where(eq(orders.id, params.order)).limit(1);
  if (!order || order.statusTokenHash !== hashToken(params.token)) {
    return <p className="px-4 py-12">This order link is not valid.</p>;
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-heading text-4xl">Thank you</h1>
      <p className="mt-4">Order {order.orderNumber}</p>
      <p className="mt-2">Total {formatUsd(order.totalCents)}</p>
      {params.local ? (
        <p className="mt-4 text-sm">
          Stripe is not configured yet, so this local checkout did not collect payment.
        </p>
      ) : (
        <p className="mt-4 text-sm">
          Payment is confirmed only after Stripe notifies the shop. A successful
          redirect is not enough on its own.
        </p>
      )}
    </div>
  );
}
