import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { formatOrderDate, getOrdersForUser, getReturnsForUser } from "@/lib/orders";
import { ReturnsClient } from "./returns-client";

type Props = { searchParams: Promise<{ order?: string | string[] }> };

async function ReturnsContent({ searchParams }: Props) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/returns");

  const query = await searchParams;
  const preselected = typeof query.order === "string" ? query.order : "";
  const [allOrders, requests] = await Promise.all([
    getOrdersForUser(session.user.id),
    getReturnsForUser(session.user.id),
  ]);
  const eligibleOrders = allOrders
    .filter((order) => !["cancelled", "return_requested"].includes(order.status))
    .map((order) => ({
      id: order.id,
      status: order.status,
      total: order.total,
      createdAt: order.createdAt.toISOString(),
    }));
  const selectedOrderId = eligibleOrders.some((order) => order.id === preselected)
    ? preselected
    : "";

  return (
    <div className="space-y-14">
      <section>
        <div className="mb-6 border-b border-[#E5E0D8] pb-4">
          <h2 className="font-heading text-3xl text-[#141414]">New request</h2>
          <p className="mt-2 text-sm text-[#6E6A65]">Choose an order and tell us why you need to cancel or return it.</p>
        </div>
        {eligibleOrders.length === 0 ? (
          <div className="border border-[#E5E0D8] bg-white p-10 text-center">
            <p className="text-sm text-[#6E6A65]">You have no orders eligible for a request.</p>
            <Button asChild className="mt-6 bg-[#141414] text-white hover:bg-[#141414]/90">
              <Link href="/products">Browse the collection</Link>
            </Button>
          </div>
        ) : (
          <div className="max-w-2xl border border-[#E5E0D8] bg-white p-8">
            <ReturnsClient orders={eligibleOrders} selectedOrderId={selectedOrderId} />
          </div>
        )}
      </section>

      <section>
        <div className="mb-6 border-b border-[#E5E0D8] pb-4">
          <h2 className="font-heading text-3xl text-[#141414]">Request history</h2>
        </div>
        {requests.length === 0 ? (
          <div className="border border-[#E5E0D8] bg-white p-10 text-center">
            <p className="text-sm text-[#6E6A65]">No return or cancellation requests yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E0D8] border border-[#E5E0D8] bg-white">
            {requests.map((request) => (
              <div key={request.id} className="flex flex-wrap items-center justify-between gap-5 p-6">
                <div className="min-w-[220px] flex-1">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">{request.type} · {request.status}</p>
                  <p className="mt-2 text-sm text-[#141414]">{request.reason}</p>
                  <p className="mt-2 text-xs text-[#6E6A65]">{formatOrderDate(new Date(request.createdAt))} · {formatPrice(request.orderTotal)}</p>
                </div>
                <Button variant="outline" asChild className="border-[#E5E0D8] hover:border-[#141414]">
                  <Link href={`/orders/${request.orderId}`}>View order</Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ReturnsSkeleton() {
  return (
    <div className="space-y-14">
      <Skeleton className="h-72 w-full bg-[#E5E0D8]/50" />
      <Skeleton className="h-48 w-full bg-[#E5E0D8]/50" />
    </div>
  );
}

export default function ReturnsPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Aftercare</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">Returns</h1>
        <p className="mt-4 text-sm text-[#6E6A65]">Request a cancellation or a return for an existing order.</p>
      </div>
      <Suspense fallback={<ReturnsSkeleton />}>
        <ReturnsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
