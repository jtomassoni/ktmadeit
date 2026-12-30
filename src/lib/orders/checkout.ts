import { eq, inArray } from "drizzle-orm";
import Stripe from "stripe";
import { db } from "@/db";
import {
  categories,
  customers,
  fulfillmentGroups,
  orderItems,
  orders,
  products,
} from "@/db/schema";
import { createId, createOrderNumber } from "@/lib/ids";
import { createSecureToken, hashToken } from "@/lib/crypto";
import { env, hasStripe } from "@/lib/env";
import { reserveInventory } from "@/lib/inventory";
import { calculateDeliveryFee, isDeliverableZip } from "@/lib/fulfillment";
import { getPickupMarket, marketPickupSnapshot } from "@/lib/markets";
import { COOKIE_CATEGORY_SLUG } from "@/lib/products/queries";
import {
  canPurchaseCategory,
  checkoutEnabled,
  getBusinessSettings,
} from "@/lib/settings";

export type CookieFulfillment = "LOCAL_DELIVERY" | "MARKET";

export type CheckoutInput = {
  email: string;
  name: string;
  items: Array<{ productId: string; variantId?: string; quantity: number }>;
  notes?: string;
  giftMessage?: string;
  cookieFulfillment?: CookieFulfillment;
  pickupMarketId?: string;
  deliveryZip?: string;
  deliveryAddress?: string;
};

export async function createCheckout(input: CheckoutInput) {
  const settings = await getBusinessSettings();
  if (!checkoutEnabled(settings.mode)) {
    throw new Error("The shop is not taking orders right now.");
  }
  if (!input.items.length) throw new Error("Your cart is empty.");

  const productRows = await db
    .select({
      product: products,
      category: categories,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      inArray(
        products.id,
        input.items.map((item) => item.productId),
      ),
    );

  let merchandiseCents = 0;
  let needsDelivery = false;
  let needsMarketPickup = false;
  const cookieFulfillment = input.cookieFulfillment || "LOCAL_DELIVERY";

  for (const item of input.items) {
    const row = productRows.find((entry) => entry.product.id === item.productId);
    if (!row || row.product.status !== "PUBLISHED") {
      throw new Error("A product in your cart is no longer available.");
    }
    if (row.category.slug !== COOKIE_CATEGORY_SLUG) {
      throw new Error("A product in your cart is no longer available.");
    }
    if (!canPurchaseCategory(settings.mode, row.category.slug)) {
      throw new Error(`${row.product.name} cannot be purchased right now.`);
    }
    merchandiseCents += row.product.priceCents * item.quantity;
    if (cookieFulfillment === "MARKET") needsMarketPickup = true;
    else needsDelivery = true;
  }

  if (needsDelivery) {
    if (!input.deliveryZip || !(await isDeliverableZip(input.deliveryZip))) {
      throw new Error("Cookie delivery is not available for that ZIP code.");
    }
    if (merchandiseCents < settings.delivery.minimumOrderCents) {
      throw new Error("This order is below the delivery minimum.");
    }
  }

  const pickupMarket = needsMarketPickup
    ? await getPickupMarket(String(input.pickupMarketId || ""))
    : null;
  if (needsMarketPickup && !pickupMarket) {
    throw new Error("Choose a confirmed upcoming craft fair for pickup.");
  }

  const deliveryCents = needsDelivery
    ? calculateDeliveryFee({
        merchandiseCents,
        feeCents: settings.delivery.feeCents,
        freeThreshold: settings.delivery.freeDeliveryThresholdCents,
      })
    : 0;
  const taxCents = Math.round((merchandiseCents * settings.taxRateBps) / 10000);
  const totalCents = merchandiseCents + deliveryCents + taxCents;

  const statusToken = createSecureToken();
  const orderId = createId("ord");
  const [customer] = await db
    .insert(customers)
    .values({
      id: createId("cus"),
      email: input.email.toLowerCase(),
      name: input.name,
    })
    .onConflictDoUpdate({
      target: customers.email,
      set: { name: input.name, updatedAt: new Date() },
    })
    .returning();

  await db.insert(orders).values({
    id: orderId,
    orderNumber: createOrderNumber(),
    customerId: customer?.id,
    email: input.email.toLowerCase(),
    merchandiseCents,
    shippingCents: 0,
    deliveryCents,
    taxCents,
    totalCents,
    notes: input.notes,
    giftMessage: input.giftMessage,
    statusTokenHash: hashToken(statusToken),
    isTest: !hasStripe(),
  });

  for (const item of input.items) {
    const row = productRows.find((entry) => entry.product.id === item.productId)!;
    await db.insert(orderItems).values({
      id: createId("itm"),
      orderId,
      productId: row.product.id,
      variantId: item.variantId,
      makerId: row.product.makerId,
      name: row.product.name,
      sku: row.product.sku,
      description: row.product.shortDescription,
      quantity: item.quantity,
      unitPriceCents: row.product.priceCents,
    });
  }

  if (needsDelivery) {
    await db.insert(fulfillmentGroups).values({
      id: createId("ful"),
      orderId,
      type: "LOCAL_DELIVERY",
      recipientName: input.name,
      postalCode: input.deliveryZip,
      addressLine1: input.deliveryAddress,
      feeCents: deliveryCents,
    });
  }
  if (pickupMarket) {
    const snapshot = marketPickupSnapshot(pickupMarket);
    await db.insert(fulfillmentGroups).values({
      id: createId("ful"),
      orderId,
      type: "MARKET",
      recipientName: input.name,
      marketId: pickupMarket.id,
      addressLine1: snapshot.addressLine1,
      city: snapshot.city,
      deliveryDate: snapshot.deliveryDate,
      deliveryWindow: snapshot.deliveryWindow,
      instructions: snapshot.instructions,
      feeCents: 0,
    });
  }

  await reserveInventory({
    orderId,
    items: input.items,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });

  if (!hasStripe()) {
    return {
      orderId,
      statusToken,
      checkoutUrl: `/order-confirmation?order=${orderId}&token=${statusToken}&local=1`,
      localOnly: true,
    };
  }

  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.email,
    success_url: `${env.NEXT_PUBLIC_SITE_URL}/order-confirmation?order=${orderId}&token=${statusToken}`,
    cancel_url: `${env.NEXT_PUBLIC_SITE_URL}/checkout?cancelled=1`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: totalCents,
          product_data: { name: `Katie Did order` },
        },
      },
    ],
    metadata: { orderId },
  });

  await db
    .update(orders)
    .set({ stripeCheckoutSessionId: session.id, updatedAt: new Date() })
    .where(eq(orders.id, orderId));

  return {
    orderId,
    statusToken,
    checkoutUrl: session.url,
    localOnly: false,
  };
}
