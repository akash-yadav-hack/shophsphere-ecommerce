import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { orderStatusHistory, orders, returns } from "@/db/schema";
import { auth } from "@/lib/auth";

const schema = z.object({ reason: z.string().trim().min(5).max(500).default("Cancelled by customer") });
type Ctx = { params: Promise<{ id: string }> };

async function cancelOrder(request: Request, { params }: Ctx) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

  const [order] = await db.select({ id: orders.id, status: orders.status }).from(orders)
    .where(and(eq(orders.id, id), eq(orders.userId, session.user.id))).limit(1);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (!["processing", "shipped"].includes(order.status)) {
    return NextResponse.json({ error: "Order is not eligible for cancellation" }, { status: 400 });
  }

  const [existing] = await db.select({ id: returns.id }).from(returns)
    .where(and(eq(returns.orderId, id), eq(returns.status, "requested"))).limit(1);
  if (existing) return NextResponse.json({ error: "A request is already pending for this order" }, { status: 400 });

  const requestId = await db.transaction(async (tx) => {
    const [created] = await tx.insert(returns).values({
      orderId: id, userId: session.user.id, type: "cancel", reason: parsed.data.reason, status: "requested",
    }).returning({ id: returns.id });
    await tx.update(orders).set({ status: "cancelled" }).where(and(eq(orders.id, id), eq(orders.userId, session.user.id)));
    await tx.insert(orderStatusHistory).values({ orderId: id, status: "cancelled", note: `Cancellation requested: ${parsed.data.reason}` });
    return created.id;
  });

  return NextResponse.json({ ok: true, requestId });
}

export async function POST(request: Request, ctx: Ctx) { return cancelOrder(request, ctx); }
export async function PATCH(request: Request, ctx: Ctx) { return cancelOrder(request, ctx); }
