import Link from "next/link";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Suspense } from "react";

import { db } from "@/db";
import { orders } from "@/db/schema";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";

type Props = { params: Promise<{ orderId: string }> };

async function OrderSuccess({ params }: Props) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in");

  const { orderId } = await params;
  const [order] = await db
    .select({
      id: orders.id,
      status: orders.status,
      paymentMethod: orders.paymentMethod,
      total: orders.total,
      shippingFullName: orders.shippingFullName,
      shippingLine1: orders.shippingLine1,
      shippingCity: orders.shippingCity,
      shippingState: orders.shippingState,
      shippingPostalCode: orders.shippingPostalCode,
    })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);

  if (!order || order.id !== orderId) notFound();
  // Simple ownership check - if not owner, treat as not found
  // ownership enforced
  const [owned] = await db
    .select({ userId: orders.userId })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  if (!owned || owned.userId !== session.user.id) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Order placed successfully</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">Thank you! Your mock COD order has been created.</p>
          <div className="rounded-md border p-4 text-sm space-y-1">
            <p><span className="text-muted-foreground">Order ID:</span> <span className="font-mono">{order.id}</span></p>
            <p><span className="text-muted-foreground">Status:</span> {order.status}</p>
            <p><span className="text-muted-foreground">Payment:</span> {order.paymentMethod}</p>
            <p><span className="text-muted-foreground">Total:</span> {formatPrice(order.total)}</p>
            <p><span className="text-muted-foreground">Ship to:</span> {order.shippingFullName}, {order.shippingLine1}, {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}</p>
          </div>
          <div className="flex gap-3">
            <Button asChild><Link href="/my-orders">My Orders</Link></Button>
            <Button variant="outline" asChild><Link href="/products">Continue Shopping</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OrderSuccessPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-12"><div className="h-64 animate-pulse rounded-xl bg-muted" /></div>}>
      <OrderSuccess params={params} />
    </Suspense>
  );
}
