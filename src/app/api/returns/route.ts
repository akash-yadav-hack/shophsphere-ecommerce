import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { orderStatusHistory, orders, returns } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getReturnsForUser } from "@/lib/orders";

const returnSchema = z.object({
  orderId: z.uuid(),
  type: z.enum(["cancel", "return"]),
  reason: z.string().trim().min(5).max(500),
});

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await getReturnsForUser(session.user.id);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = returnSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { orderId, type, reason } = parsed.data;
  const [order] = await db
    .select({ id: orders.id, status: orders.status })
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.userId, session.user.id)))
    .limit(1);

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.status === "cancelled" || order.status === "return_requested") {
    return NextResponse.json({ error: "A request is already in progress for this order" }, { status: 400 });
  }
  if (type === "return" && order.status !== "delivered") {
    return NextResponse.json({ error: "Returns are available after delivery" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: returns.id })
    .from(returns)
    .where(and(eq(returns.orderId, orderId), eq(returns.status, "requested")))
    .limit(1);
  if (existing) {
    return NextResponse.json({ error: "A request is already pending for this order" }, { status: 400 });
  }

  const nextStatus = type === "cancel" ? "cancelled" : "return_requested";
  const requestId = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(returns)
      .values({ orderId, userId: session.user.id, type, reason, status: "requested" })
      .returning({ id: returns.id });

    await tx
      .update(orders)
      .set({ status: nextStatus })
      .where(and(eq(orders.id, orderId), eq(orders.userId, session.user.id)));

    await tx.insert(orderStatusHistory).values({
      orderId,
      status: nextStatus,
      note: `${type === "cancel" ? "Cancellation" : "Return"} requested: ${reason}`,
    });

    return created.id;
  });

  return NextResponse.json({ ok: true, requestId }, { status: 201 });
}
