import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { formatOrderDate, getOrdersForUser } from "@/lib/orders";

async function OrdersContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/orders");

  const orders = await getOrdersForUser(session.user.id);

  if (!orders.length) {
    return (
      <div className="border border-[#E5E0D8] bg-white p-12 text-center">
        <p className="text-sm text-[#6E6A65]">You have no orders yet.</p>
        <Button asChild className="mt-6 bg-[#141414] text-white hover:bg-[#141414]/90">
          <Link href="/products">Browse the collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#E5E0D8] border border-[#E5E0D8] bg-white">
      {orders.map((order) => (
        <div key={order.id} className="flex flex-wrap items-center justify-between gap-6 p-6">
          <div className="min-w-[220px] flex-1">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">{formatOrderDate(new Date(order.createdAt))}</p>
            <p className="mt-2 font-mono text-sm text-[#141414]">{order.id}</p>
            <p className="mt-1 text-xs text-[#6E6A65]">
              {order.itemCount} {order.itemCount === 1 ? "item" : "items"} · {order.paymentMethod}
            </p>
          </div>
          <div className="flex items-center gap-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Status</p>
              <p className="mt-1 text-sm capitalize text-[#141414]">{order.status.replace("_", " ")}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Total</p>
              <p className="mt-1 text-sm text-[#141414]">{formatPrice(order.total)}</p>
            </div>
            <Button variant="outline" asChild className="border-[#141414] hover:bg-[#141414] hover:text-white">
              <Link href={`/orders/${order.id}`}>Track order</Link>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-28 w-full bg-[#E5E0D8]/50" />
      ))}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Your History</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">My Orders</h1>
        <p className="mt-4 text-sm text-[#6E6A65]">Review past purchases and follow their progress.</p>
      </div>
      <Suspense fallback={<OrdersSkeleton />}>
        <OrdersContent />
      </Suspense>
    </div>
  );
}
