import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { productReviews, products } from "@/db/schema";
import { auth } from "@/lib/auth";
import { uploadReviewImage } from "@/lib/imagekit";

const bodySchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(1, "Comment is required").max(1000),
});

type RouteContext = { params: Promise<{ slug: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);
  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

  const parsed = bodySchema.safeParse({
    rating: Number(formData.get("rating")),
    comment: String(formData.get("comment") ?? ""),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  let imageUrl: string | null = null;
  const image = formData.get("image");
  if (image instanceof File && image.size > 0) {
    if (!image.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
    }
    if (image.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be 5MB or smaller" }, { status: 400 });
    }
    try {
      imageUrl = await uploadReviewImage(image);
    } catch (error) {
      console.error("Review image upload failed", error);
      return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
    }
  }

  await db.insert(productReviews).values({
    productId: product.id,
    userId: session.user.id,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    imageUrl,
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
