import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { formatOrderDate, getOrderDetailForUser } from "@/lib/orders";

const statusLabels: Record<string, string> = {
  processing: "Order placed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  return_requested: "Return requested",
};

type Props = { params: Promise<{ orderId: string }> };

async function TrackingContent({ params }: Props) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect(`/sign-in?next=/orders`);

  const { orderId } = await params;
  const detail = await getOrderDetailForUser(session.user.id, orderId);
  if (!detail) notFound();

  const { order, items, history, returnRequests } = detail;
  const canRequest = ["processing", "shipped", "delivered"].includes(order.status);

  return (
    <div className="space-y-10">
      <Link href="/orders" className="inline-flex text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">
        ← All orders
      </Link>

      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          <div className="border border-[#E5E0D8] bg-white p-8">
            <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#E5E0D8] pb-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Order</p>
                <h2 className="mt-3 font-mono text-sm text-[#141414]">{order.id}</h2>
                <p className="mt-2 text-xs text-[#6E6A65]">Placed {formatOrderDate(new Date(order.createdAt))}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Status</p>
                <p className="mt-2 text-sm capitalize text-[#141414]">{order.status.replace("_", " ")}</p>
                <p className="mt-1 text-xs text-[#6E6A65]">{order.paymentMethod}</p>
              </div>
            </div>

            <h3 className="mt-8 font-heading text-2xl text-[#141414]">Items</h3>
            <div className="mt-5 divide-y divide-[#E5E0D8]">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-5 py-5">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" sizes="64px" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[#141414]">{item.productName}</p>
                    {item.variantLabel ? <p className="mt-1 text-xs text-[#6E6A65]">{item.variantLabel}</p> : null}
                    <p className="mt-1 text-xs text-[#6E6A65]">Qty {item.quantity} · {formatPrice(item.unitPrice)} each</p>
                  </div>
                  <p className="text-sm text-[#141414]">{formatPrice(item.lineTotal)}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-[#E5E0D8] pt-6 text-sm">
              <div className="flex justify-between text-[#6E6A65]"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between text-[#6E6A65]"><span>Delivery</span><span>{formatPrice(order.deliveryFee)}</span></div>
              <div className="flex justify-between text-[#141414]"><span>Total</span><span>{formatPrice(order.total)}</span></div>
            </div>
          </div>

          {returnRequests.length > 0 ? (
            <div className="border border-[#E5E0D8] bg-white p-8">
              <h3 className="font-heading text-2xl text-[#141414]">Return & cancellation requests</h3>
              <div className="mt-5 divide-y divide-[#E5E0D8]">
                {returnRequests.map((request) => (
                  <div key={request.id} className="py-4 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="capitalize text-[#141414]">{request.type}</span>
                      <span className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">{request.status}</span>
                    </div>
                    <p className="mt-2 text-[#6E6A65]">{request.reason}</p>
                    <p className="mt-1 text-xs text-[#6E6A65]">{formatOrderDate(new Date(request.createdAt))}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-10">
          <div className="border border-[#E5E0D8] bg-white p-8">
            <h3 className="font-heading text-2xl text-[#141414]">Tracking</h3>
            <ol className="mt-6 space-y-6">
              {history.map((entry) => (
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

          <div className="border border-[#E5E0D8] bg-white p-8">
            <h3 className="font-heading text-2xl text-[#141414]">Delivery details</h3>
            <p className="mt-5 text-sm leading-relaxed text-[#6E6A65]">
              {order.shippingFullName}<br />
              {order.shippingLine1}{order.shippingLine2 ? `, ${order.shippingLine2}` : ""}<br />
              {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}<br />
              {order.shippingCountry}
            </p>
            <p className="mt-4 text-sm text-[#6E6A65]">Phone: <span className="text-[#141414]">{order.shippingPhone}</span></p>
            {canRequest ? (
              <Button variant="outline" asChild className="mt-8 w-full border-[#141414] hover:bg-[#141414] hover:text-white">
                <Link href={`/returns?order=${order.id}`}>Cancel or return order</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function TrackingSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
      <Skeleton className="h-96 w-full bg-[#E5E0D8]/50" />
      <Skeleton className="h-96 w-full bg-[#E5E0D8]/50" />
    </div>
  );
}

export default function OrderTrackingPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Order Tracking</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">Your Order</h1>
        <p className="mt-4 text-sm text-[#6E6A65]">Follow its journey from placement to delivery.</p>
      </div>
      <Suspense fallback={<TrackingSkeleton />}>
        <TrackingContent params={params} />
      </Suspense>
    </div>
  );
}
