import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { orderStatusHistory, orders } from "@/db/schema";
import { auth } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

function advanceStatuses(createdAt: Date, current: string) {
  if (["cancelled", "return_requested"].includes(current)) return [] as Array<{ status: string; note: string; createdAt: Date }>;
  const ageHours = (Date.now() - createdAt.getTime()) / 36e5;
  const steps: Array<{ status: string; note: string; afterHours: number }> = [
    { status: "shipped", note: "Order shipped (MVP auto-progress).", afterHours: 24 },
    { status: "delivered", note: "Order delivered (MVP auto-progress).", afterHours: 72 },
  ];
  const rank = ["processing", "shipped", "delivered"];
  const currentIdx = rank.indexOf(current);
  return steps.filter((s) => ageHours >= s.afterHours && rank.indexOf(s.status) > currentIdx)
    .map((s) => ({ status: s.status, note: s.note, createdAt: new Date(createdAt.getTime() + s.afterHours * 36e5) }));
}

export async function GET(_request: Request, { params }: Ctx) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const [order] = await db.select().from(orders).where(and(eq(orders.id, id), eq(orders.userId, session.user.id))).limit(1);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const history = await db.select().from(orderStatusHistory).where(eq(orderStatusHistory.orderId, id)).orderBy(orderStatusHistory.createdAt);
  const existing = new Set(history.map((h) => h.status));
  const toAdd = advanceStatuses(new Date(order.createdAt), order.status).filter((s) => !existing.has(s.status));

  if (toAdd.length) {
    await db.insert(orderStatusHistory).values(toAdd.map((s) => ({ orderId: id, status: s.status, note: s.note, createdAt: s.createdAt })));
    const latest = toAdd[toAdd.length - 1].status;
    await db.update(orders).set({ status: latest }).where(eq(orders.id, id));
    const updated = await db.select().from(orderStatusHistory).where(eq(orderStatusHistory.orderId, id)).orderBy(orderStatusHistory.createdAt);
    return NextResponse.json({ orderId: id, status: latest, timeline: updated });
  }

  return NextResponse.json({ orderId: id, status: order.status, timeline: history });
}
