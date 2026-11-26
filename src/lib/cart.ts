import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { cartItems, carts, productImages, productVariants, products } from "@/db/schema";

export type CartResponseItem = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
  variantId: string | null;
  variantLabel: string | null;
  quantity: number;
  stock: number;
};

export async function getOrCreateCart(userId: string) {
  const [existing] = await db.select({ id: carts.id }).from(carts).where(eq(carts.userId, userId)).limit(1);
  if (existing) return existing.id;
  const [created] = await db.insert(carts).values({ userId }).returning({ id: carts.id });
  return created.id;
}

export async function getCartItemsForUser(userId: string): Promise<CartResponseItem[]> {
  const cartId = await getOrCreateCart(userId);
  const rows = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      variantId: cartItems.variantId,
      quantity: cartItems.quantity,
      slug: products.slug,
      name: products.name,
      price: products.price,
      productStock: products.stock,
      variantName: productVariants.name,
      variantValue: productVariants.value,
      variantStock: productVariants.stock,
      imageUrl: productImages.url,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .leftJoin(productVariants, eq(cartItems.variantId, productVariants.id))
    .leftJoin(
      productImages,
      and(eq(productImages.productId, products.id), eq(productImages.sortOrder, 0)),
    )
    .where(eq(cartItems.cartId, cartId));

  return rows.map((r) => {
    const stock = Math.max(1, r.variantId ? (r.variantStock ?? r.productStock) : r.productStock);
    return {
      id: r.id,
      productId: r.productId,
      slug: r.slug,
      name: r.name,
      price: Number(r.price),
      imageUrl: r.imageUrl,
      variantId: r.variantId,
      variantLabel: r.variantId && r.variantName && r.variantValue ? `${r.variantName}: ${r.variantValue}` : null,
      quantity: Math.max(1, Math.min(r.quantity, stock)),
      stock,
    };
  });
}

export async function addOrIncrementCartItem(
  userId: string,
  input: { productId: string; variantId?: string | null; quantity?: number },
) {
  const cartId = await getOrCreateCart(userId);
  const variantId = input.variantId ?? null;
  const qty = Math.max(1, Math.floor(input.quantity ?? 1));

  const [product] = await db
    .select({ id: products.id, stock: products.stock })
    .from(products)
    .where(eq(products.id, input.productId))
    .limit(1);
  if (!product) throw new Error("PRODUCT_NOT_FOUND");

  let stock = product.stock;
  if (variantId) {
    const [variant] = await db
      .select({ id: productVariants.id, stock: productVariants.stock, productId: productVariants.productId })
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .limit(1);
    if (!variant || variant.productId !== input.productId) throw new Error("VARIANT_NOT_FOUND");
    stock = variant.stock;
  }
  stock = Math.max(1, stock);

  const where = and(
    eq(cartItems.cartId, cartId),
    eq(cartItems.productId, input.productId),
    variantId ? eq(cartItems.variantId, variantId) : isNull(cartItems.variantId),
  );
  const [existing] = await db.select({ id: cartItems.id, quantity: cartItems.quantity }).from(cartItems).where(where).limit(1);

  if (existing) {
    await db
      .update(cartItems)
      .set({ quantity: Math.min(existing.quantity + qty, stock) })
      .where(eq(cartItems.id, existing.id));
  } else {
    await db.insert(cartItems).values({
      cartId,
      productId: input.productId,
      variantId,
      quantity: Math.min(qty, stock),
    });
  }

  return getCartItemsForUser(userId);
}
