import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { formatOrderDate, getOrderDetailForUser } from "@/lib/orders";

const statusLabels: Record<string, string> = {
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  return_requested: "Return requested",
};

async function TrackingContent({ params }: { params: Promise<{ orderId: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/orders");
  const { orderId } = await params;
  const detail = await getOrderDetailForUser(session.user.id, orderId);
  if (!detail) notFound();

  return (
    <div className="border border-[#E5E0D8] bg-white p-8">
      <div className="flex items-center justify-between gap-4 border-b border-[#E5E0D8] pb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Order Tracking</p>
          <p className="mt-2 font-mono text-sm text-[#141414]">{detail.order.id}</p>
        </div>
        <Link href={`/orders/${detail.order.id}`} className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">View order</Link>
      </div>
      <ol className="mt-6 space-y-6">
        {detail.history.map((entry) => (
          <li key={entry.id} className="flex gap-4">
            <span className="mt-2 h-2 w-2 shrink-0 bg-[#A68A64]" />
            <div>
              <p className="text-sm text-[#141414]">{statusLabels[entry.status] ?? entry.status}</p>
              {entry.note ? <p className="mt-1 text-xs leading-relaxed text-[#6E6A65]">{entry.note}</p> : null}
              <p className="mt-1 text-xs text-[#6E6A65]">{formatOrderDate(new Date(entry.createdAt))}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function OrderTrackingPage({ params }: { params: Promise<{ orderId: string }> }) {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Tracking</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">Order Status</h1>
      </div>
      <Suspense fallback={<Skeleton className="h-64 w-full bg-[#E5E0D8]/50" />}>
        <TrackingContent params={params} />
      </Suspense>
    </div>
  );
}
