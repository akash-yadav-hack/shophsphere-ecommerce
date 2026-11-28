import Link from "next/link";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Suspense } from "react";

import { db } from "@/db";
import { orders } from "@/db/schema";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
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
      userId: orders.userId,
    })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);

  if (!order || order.id !== orderId || order.userId !== session.user.id) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 lg:py-24">
      <div className="border border-[#E5E0D8] bg-white p-8 sm:p-12">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Order Confirmed</p>
        <h1 className="mt-4 font-heading text-5xl font-medium leading-[0.95] text-[#141414]">Thank you for your order.</h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#6E6A65]">Your mock COD order has been placed successfully. We&apos;ll keep it simple � no real payment was collected.</p>

        <div className="mt-10 border-y border-[#E5E0D8] py-6 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <p><span className="text-[#6E6A65]">Order ID</span><br /><span className="font-mono text-[#141414]">{order.id}</span></p>
            <p><span className="text-[#6E6A65]">Status</span><br /><span className="text-[#141414] capitalize">{order.status}</span></p>
            <p><span className="text-[#6E6A65]">Payment</span><br /><span className="text-[#141414]">{order.paymentMethod}</span></p>
            <p><span className="text-[#6E6A65]">Total</span><br /><span className="text-[#141414]">{formatPrice(order.total)}</span></p>
          </div>
          <p className="mt-4 text-[#6E6A65]">Ship to: <span className="text-[#141414]">{order.shippingFullName}, {order.shippingLine1}, {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}</span></p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild className="bg-[#141414] text-white hover:bg-[#141414]/90"><Link href="/products">Continue Shopping</Link></Button>
          <Button variant="outline" asChild className="border-[#E5E0D8] hover:border-[#141414]"><Link href="/orders">My Orders</Link></Button>
          <Button variant="outline" asChild className="border-[#E5E0D8] hover:border-[#141414]"><Link href={`/orders/${order.id}`}>Track order</Link></Button>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-6 py-16"><div className="h-64 animate-pulse bg-[#E5E0D8]/50" /></div>}>
      <OrderSuccess params={params} />
    </Suspense>
  );
}