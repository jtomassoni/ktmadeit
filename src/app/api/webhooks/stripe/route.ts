import { NextResponse } from "next/server";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders, processedWebhooks } from "@/db/schema";
import { env, hasStripe } from "@/lib/env";
import { consumeReservations } from "@/lib/inventory";
import { createId } from "@/lib/ids";

export async function POST(request: Request) {
  if (!hasStripe() || !env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
  }

  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const payload = await request.text();
  const event = stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);

  const existing = await db
    .select()
    .from(processedWebhooks)
    .where(eq(processedWebhooks.eventId, event.id))
    .limit(1);
  if (existing[0]) return NextResponse.json({ received: true, duplicate: true });

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId && session.payment_status === "paid") {
      await db
        .update(orders)
        .set({
          status: "PAID",
          paidAt: new Date(),
          stripePaymentIntentId:
            typeof session.payment_intent === "string" ? session.payment_intent : null,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));
      await consumeReservations(orderId);
    }
  }

  await db.insert(processedWebhooks).values({
    id: createId("wh"),
    provider: "stripe",
    eventId: event.id,
  });

  return NextResponse.json({ received: true });
}
