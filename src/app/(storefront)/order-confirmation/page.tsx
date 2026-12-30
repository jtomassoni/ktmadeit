import { eq } from "drizzle-orm";
import { db } from "@/db";
import { fulfillmentGroups, orders } from "@/db/schema";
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
  const groups = await db
    .select()
    .from(fulfillmentGroups)
    .where(eq(fulfillmentGroups.orderId, order.id));

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-heading text-4xl">Thank you</h1>
      <p className="mt-4">Order {order.orderNumber}</p>
      <p className="mt-2">Total {formatUsd(order.totalCents)}</p>
      {groups.map((group) => (
        <div key={group.id} className="mt-4 text-sm">
          {group.type === "MARKET" ? (
            <p>{group.instructions || "Pickup at the selected craft fair."}</p>
          ) : null}
          {group.type === "LOCAL_DELIVERY" ? <p>Cookie delivery to the address you entered.</p> : null}
          {group.type === "SHIPPING" ? <p>Wooden goods will ship to the address you entered.</p> : null}
        </div>
      ))}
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
