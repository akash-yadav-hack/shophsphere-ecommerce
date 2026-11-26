import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { wishlistItems } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getWishlistForUser } from "@/lib/wishlist";

type Ctx = { params: Promise<{ productId: string }> };

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { productId } = await params;

  await db
    .delete(wishlistItems)
    .where(and(eq(wishlistItems.userId, session.user.id), eq(wishlistItems.productId, productId)));

  const items = await getWishlistForUser(session.user.id);
  return NextResponse.json({ items });
}
