import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { orderItems, orderStatusHistory, orders, products, returns, wishlistItems } from "@/db/schema";

export async function getOrdersForUser(userId: string) {
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));

  if (!rows.length) return [];

  const items = await db
    .select({
      orderId: orderItems.orderId,
      productId: orderItems.productId,
      productName: orderItems.productName,
      imageUrl: orderItems.imageUrl,
      slug: products.slug,
    })
    .from(orderItems)
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(
      inArray(
        orderItems.orderId,
        rows.map((order) => order.id),
      ),
    );

  const counts = new Map<string, number>();
  const previews = new Map<string, { imageUrl: string | null; productName: string; slug: string }>();
  for (const item of items) {
    counts.set(item.orderId, (counts.get(item.orderId) ?? 0) + 1);
    if (!previews.has(item.orderId)) {
      previews.set(item.orderId, { imageUrl: item.imageUrl, productName: item.productName, slug: item.slug });
    }
  }

  return rows.map((order) => ({
    ...order,
    itemCount: counts.get(order.id) ?? 0,
    preview: previews.get(order.id) ?? null,
  }));
}

export async function getOrderDetailForUser(userId: string, orderId: string) {
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, userId)))
    .limit(1);

  if (!order) return null;

  const [items, history, returnRequests] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, orderId)).orderBy(orderItems.createdAt),
    db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, orderId))
      .orderBy(orderStatusHistory.createdAt),
    db
      .select()
      .from(returns)
      .where(eq(returns.orderId, orderId))
      .orderBy(desc(returns.createdAt)),
  ]);

  return { order, items, history, returnRequests };
}

export async function getReturnsForUser(userId: string) {
  return db
    .select({
      id: returns.id,
      type: returns.type,
      reason: returns.reason,
      status: returns.status,
      createdAt: returns.createdAt,
      orderId: returns.orderId,
      orderStatus: orders.status,
      orderTotal: orders.total,
    })
    .from(returns)
    .innerJoin(orders, eq(returns.orderId, orders.id))
    .where(eq(returns.userId, userId))
    .orderBy(desc(returns.createdAt));
}

export async function getAccountSummary(userId: string) {
  const [orderRows, wishlistRows, returnRows] = await Promise.all([
    db.select({ id: orders.id }).from(orders).where(eq(orders.userId, userId)),
    db.select({ productId: wishlistItems.productId }).from(wishlistItems).where(eq(wishlistItems.userId, userId)),
    db.select({ id: returns.id }).from(returns).where(eq(returns.userId, userId)),
  ]);

  return {
    orders: orderRows.length,
    wishlist: wishlistRows.length,
    returns: returnRows.length,
  };
}

export function formatOrderDate(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(value);
}
