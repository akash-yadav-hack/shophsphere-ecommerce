import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { cartItems, carts, orderItems, orderStatusHistory, orders } from "@/db/schema";
import { auth } from "@/lib/auth";
import { getCartItemsForUser } from "@/lib/cart";

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  line1: z.string().trim().min(4).max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(4).max(20),
  country: z.string().trim().min(2).max(80).default("India"),
  paymentMethod: z.literal("cod_mock").default("cod_mock"),
});

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const items = await getCartItemsForUser(session.user.id);
  if (!items.length) return NextResponse.json({ error: "Cart is empty" }, { status: 400 });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = subtotal >= 2000 ? 0 : 99;
  const discount = 0;
  const total = subtotal - discount + deliveryFee;
  const shipping = parsed.data;

  const orderId = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        userId: session.user.id,
        status: "processing",
        paymentMethod: shipping.paymentMethod,
        paymentStatus: "pending",
        subtotal: subtotal.toFixed(2),
        discount: discount.toFixed(2),
        deliveryFee: deliveryFee.toFixed(2),
        total: total.toFixed(2),
        deliveryMethod: "standard",
        shippingFullName: shipping.fullName,
        shippingPhone: shipping.phone,
        shippingLine1: shipping.line1,
        shippingLine2: shipping.line2 || null,
        shippingCity: shipping.city,
        shippingState: shipping.state,
        shippingPostalCode: shipping.postalCode,
        shippingCountry: shipping.country,
      })
      .returning({ id: orders.id });

    await tx.insert(orderItems).values(
      items.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        productName: item.name,
        variantLabel: item.variantLabel,
        unitPrice: item.price.toFixed(2),
        quantity: item.quantity,
        lineTotal: (item.price * item.quantity).toFixed(2),
        imageUrl: item.imageUrl,
      })),
    );

    await tx.insert(orderStatusHistory).values({
      orderId: order.id,
      status: "processing",
      note: "Order placed (COD mock).",
    });

    const [cart] = await tx.select({ id: carts.id }).from(carts).where(eq(carts.userId, session.user.id)).limit(1);
    if (cart) await tx.delete(cartItems).where(eq(cartItems.cartId, cart.id));

    return order.id;
  });

  return NextResponse.json({ orderId }, { status: 201 });
}
