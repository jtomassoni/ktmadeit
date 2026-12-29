import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { hashToken } from "@/lib/crypto";
import { formatUsd } from "@/lib/money";

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.statusTokenHash, hashToken(token)))
    .limit(1);

  if (!order) {
    return <p className="px-4 py-12">This order link is not valid.</p>;
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-heading text-4xl">Order {order.orderNumber}</h1>
      <p className="mt-4">Status: {order.status}</p>
      <p>Total: {formatUsd(order.totalCents)}</p>
    </div>
  );
}
