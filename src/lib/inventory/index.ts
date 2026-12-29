import { and, eq, isNull, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  inventoryAdjustments,
  inventoryPools,
  inventoryReservations,
  products,
  productVariants,
} from "@/db/schema";
import { createId } from "@/lib/ids";

export async function restockProduct(options: {
  productId: string;
  quantity: number;
  administratorId?: string;
  reason?: string;
}) {
  if (options.quantity <= 0) {
    throw new Error("Restock quantity must be greater than zero");
  }

  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, options.productId))
    .limit(1);
  if (!product) throw new Error("Product not found");

  if (product.inventoryPoolId) {
    await db
      .update(inventoryPools)
      .set({
        available: sql`${inventoryPools.available} + ${options.quantity}`,
        lowStockNotified: false,
        soldOutNotified: false,
        updatedAt: new Date(),
      })
      .where(eq(inventoryPools.id, product.inventoryPoolId));
  }

  await db
    .update(products)
    .set({
      inventoryQuantity: sql`${products.inventoryQuantity} + ${options.quantity}`,
      updatedAt: new Date(),
    })
    .where(eq(products.id, product.id));

  await db.insert(inventoryAdjustments).values({
    id: createId("adj"),
    productId: product.id,
    poolId: product.inventoryPoolId,
    quantityDelta: options.quantity,
    reason: options.reason ?? "Restock",
    administratorId: options.administratorId,
  });
}

export async function reserveInventory(options: {
  orderId: string;
  items: Array<{
    productId: string;
    variantId?: string | null;
    quantity: number;
  }>;
  expiresAt: Date;
}) {
  await db.transaction(async (tx) => {
    for (const item of options.items) {
      const [product] = await tx
        .select()
        .from(products)
        .where(eq(products.id, item.productId))
        .limit(1);
      if (!product) throw new Error("Product not found");

      const units = item.quantity * product.inventoryUnitsPerSale;
      const available = product.inventoryQuantity - product.reservedQuantity;
      if (available < units) {
        throw new Error(`${product.name} does not have enough inventory`);
      }

      await tx
        .update(products)
        .set({
          reservedQuantity: sql`${products.reservedQuantity} + ${units}`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, product.id));

      if (item.variantId) {
        await tx
          .update(productVariants)
          .set({
            reservedQuantity: sql`${productVariants.reservedQuantity} + ${item.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(productVariants.id, item.variantId));
      }

      if (product.inventoryPoolId) {
        await tx
          .update(inventoryPools)
          .set({
            reserved: sql`${inventoryPools.reserved} + ${units}`,
            updatedAt: new Date(),
          })
          .where(eq(inventoryPools.id, product.inventoryPoolId));
      }

      await tx.insert(inventoryReservations).values({
        id: createId("rsv"),
        orderId: options.orderId,
        productId: product.id,
        variantId: item.variantId ?? null,
        poolId: product.inventoryPoolId,
        quantity: units,
        expiresAt: options.expiresAt,
      });
    }
  });
}

export async function consumeReservations(orderId: string) {
  const reservations = await db
    .select()
    .from(inventoryReservations)
    .where(
      and(
        eq(inventoryReservations.orderId, orderId),
        isNull(inventoryReservations.releasedAt),
        isNull(inventoryReservations.consumedAt),
      ),
    );

  await db.transaction(async (tx) => {
    for (const reservation of reservations) {
      if (reservation.productId) {
        await tx
          .update(products)
          .set({
            inventoryQuantity: sql`${products.inventoryQuantity} - ${reservation.quantity}`,
            reservedQuantity: sql`${products.reservedQuantity} - ${reservation.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, reservation.productId));
      }
      if (reservation.poolId) {
        await tx
          .update(inventoryPools)
          .set({
            available: sql`${inventoryPools.available} - ${reservation.quantity}`,
            reserved: sql`${inventoryPools.reserved} - ${reservation.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(inventoryPools.id, reservation.poolId));
      }
      await tx
        .update(inventoryReservations)
        .set({ consumedAt: new Date() })
        .where(eq(inventoryReservations.id, reservation.id));
    }
  });
}

export async function releaseReservations(orderId: string) {
  const reservations = await db
    .select()
    .from(inventoryReservations)
    .where(
      and(
        eq(inventoryReservations.orderId, orderId),
        isNull(inventoryReservations.releasedAt),
        isNull(inventoryReservations.consumedAt),
      ),
    );

  await db.transaction(async (tx) => {
    for (const reservation of reservations) {
      if (reservation.productId) {
        await tx
          .update(products)
          .set({
            reservedQuantity: sql`${products.reservedQuantity} - ${reservation.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, reservation.productId));
      }
      if (reservation.poolId) {
        await tx
          .update(inventoryPools)
          .set({
            reserved: sql`${inventoryPools.reserved} - ${reservation.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(inventoryPools.id, reservation.poolId));
      }
      await tx
        .update(inventoryReservations)
        .set({ releasedAt: new Date() })
        .where(eq(inventoryReservations.id, reservation.id));
    }
  });
}

export async function releaseExpiredReservations() {
  const expired = await db
    .select()
    .from(inventoryReservations)
    .where(
      and(
        isNull(inventoryReservations.releasedAt),
        isNull(inventoryReservations.consumedAt),
        lt(inventoryReservations.expiresAt, new Date()),
      ),
    );

  const orderIds = [...new Set(expired.map((row) => row.orderId))];
  for (const orderId of orderIds) {
    await releaseReservations(orderId);
  }
  return orderIds.length;
}
