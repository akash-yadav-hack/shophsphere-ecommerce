import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { productImages, products, wishlistItems } from "@/db/schema";

export async function getWishlistForUser(userId: string) {
  return db
    .select({
      productId: wishlistItems.productId,
      createdAt: wishlistItems.createdAt,
      name: products.name,
      slug: products.slug,
      price: products.price,
      compareAtPrice: products.compareAtPrice,
      stock: products.stock,
      imageUrl: productImages.url,
    })
    .from(wishlistItems)
    .innerJoin(products, eq(wishlistItems.productId, products.id))
    .leftJoin(productImages, and(eq(productImages.productId, products.id), eq(productImages.sortOrder, 0)))
    .where(eq(wishlistItems.userId, userId))
    .orderBy(desc(wishlistItems.createdAt));
}
