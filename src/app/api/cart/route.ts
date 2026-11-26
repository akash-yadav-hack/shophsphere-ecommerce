import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { addOrIncrementCartItem, getCartItemsForUser } from "@/lib/cart";

const postSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable().optional(),
  quantity: z.number().int().min(1).max(99).optional(),
});

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await getCartItemsForUser(session.user.id);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  try {
    const items = await addOrIncrementCartItem(session.user.id, parsed.data);
    return NextResponse.json({ items }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERROR";
    if (msg === "PRODUCT_NOT_FOUND" || msg === "VARIANT_NOT_FOUND") {
      return NextResponse.json({ error: "Product or variant not found" }, { status: 404 });
    }
    console.error("Cart POST error", e);
    return NextResponse.json({ error: "Failed to add cart item" }, { status: 500 });
  }
}
