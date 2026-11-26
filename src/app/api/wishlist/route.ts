import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { wishlistItems } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getWishlistForUser } from "@/lib/wishlist";

const postSchema = z.object({ productId: z.string().uuid() });

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await getWishlistForUser(session.user.id);
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  await db
    .insert(wishlistItems)
    .values({ userId: session.user.id, productId: parsed.data.productId })
    .onConflictDoNothing();
  const items = await getWishlistForUser(session.user.id);
  return NextResponse.json({ items }, { status: 201 });
}
