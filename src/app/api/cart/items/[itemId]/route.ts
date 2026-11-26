import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { cartItems, carts } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getCartItemsForUser } from "@/lib/cart";

const patchSchema = z.object({ quantity: z.number().int().min(0).max(99) });
type Ctx = { params: Promise<{ itemId: string }> };

async function getOwnedItem(userId: string, itemId: string) {
  const [item] = await db
    .select({ id: cartItems.id })
    .from(cartItems)
    .innerJoin(carts, eq(cartItems.cartId, carts.id))
    .where(and(eq(cartItems.id, itemId), eq(carts.userId, userId)))
    .limit(1);
  return item ?? null;
}

export async function PATCH(request: Request, { params }: Ctx) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { itemId } = await params;
  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const owned = await getOwnedItem(session.user.id, itemId);
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (parsed.data.quantity <= 0) {
    await db.delete(cartItems).where(eq(cartItems.id, itemId));
  } else {
    await db.update(cartItems).set({ quantity: parsed.data.quantity }).where(eq(cartItems.id, itemId));
  }
  const items = await getCartItemsForUser(session.user.id);
  return NextResponse.json({ items });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { itemId } = await params;
  const owned = await getOwnedItem(session.user.id, itemId);
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await db.delete(cartItems).where(eq(cartItems.id, itemId));
  const items = await getCartItemsForUser(session.user.id);
  return NextResponse.json({ items });
}
