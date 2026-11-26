import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { addOrIncrementCartItem, getCartItemsForUser } from "@/lib/cart";

const schema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().nullable().optional(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .max(100),
});

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  for (const item of parsed.data.items) {
    try {
      await addOrIncrementCartItem(session.user.id, item);
    } catch {
      // skip invalid/stale local items
    }
  }
  const items = await getCartItemsForUser(session.user.id);
  return NextResponse.json({ items });
}
