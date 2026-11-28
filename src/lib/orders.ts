import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { orderItems, orderStatusHistory, orders, returns, wishlistItems } from "@/db/schema";

export async function getOrdersForUser(userId: string) {
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));

  if (!rows.length) return [];

  const items = await db
    .select({ orderId: orderItems.orderId })
    .from(orderItems)
    .where(
      inArray(
        orderItems.orderId,
        rows.map((order) => order.id),
      ),
    );

  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.orderId, (counts.get(item.orderId) ?? 0) + 1);

  return rows.map((order) => ({ ...order, itemCount: counts.get(order.id) ?? 0 }));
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
