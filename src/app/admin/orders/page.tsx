import { desc } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { formatUsd } from "@/lib/money";

export default async function AdminOrdersPage() {
  await requireAdmin();
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-heading text-4xl">Orders</h1>
      <div className="mt-6 space-y-3">
        {rows.map((order) => (
          <div key={order.id} className="border border-forest/10 p-4">
            <p>{order.orderNumber}</p>
            <p className="text-sm">
              {order.email} · {order.status} · {formatUsd(order.totalCents)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
