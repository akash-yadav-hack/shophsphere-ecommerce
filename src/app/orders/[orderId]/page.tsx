import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { getOrderDetailForUser } from "@/lib/orders";
import { OrderTrackingClient } from "./order-tracking-client";

type Props = { params: Promise<{ orderId: string }> };

async function TrackingContent({ params }: Props) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect(`/sign-in?next=/orders`);

  const { orderId } = await params;
  const detail = await getOrderDetailForUser(session.user.id, orderId);
  if (!detail) notFound();

  const { order, items, history, returnRequests } = detail;

  return (
    <OrderTrackingClient
      order={{
        id: order.id,
        status: order.status,
        paymentMethod: order.paymentMethod,
        subtotal: String(order.subtotal),
        deliveryFee: String(order.deliveryFee),
        total: String(order.total),
        createdAt: new Date(order.createdAt).toISOString(),
        shippingFullName: order.shippingFullName,
        shippingPhone: order.shippingPhone,
        shippingLine1: order.shippingLine1,
        shippingLine2: order.shippingLine2,
        shippingCity: order.shippingCity,
        shippingState: order.shippingState,
        shippingPostalCode: order.shippingPostalCode,
        shippingCountry: order.shippingCountry,
      }}
      items={items.map((item) => ({
        id: item.id,
        productName: item.productName,
        imageUrl: item.imageUrl,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPrice: String(item.unitPrice),
        lineTotal: String(item.lineTotal),
      }))}
      history={history.map((entry) => ({
        id: entry.id,
        status: entry.status,
        note: entry.note,
        createdAt: new Date(entry.createdAt).toISOString(),
      }))}
      returnRequests={returnRequests.map((request) => ({
        id: request.id,
        type: request.type,
        reason: request.reason,
        status: request.status,
        createdAt: new Date(request.createdAt).toISOString(),
      }))}
    />
  );
}

function TrackingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6E1D6] pb-6">
        <Skeleton className="h-3 w-24 bg-[#E6E1D6]" />
        <Skeleton className="mt-5 h-3 w-32 bg-[#E6E1D6]" />
        <Skeleton className="mt-3 h-12 w-64 max-w-full bg-[#E6E1D6]" />
        <Skeleton className="mt-3 h-4 w-full max-w-md bg-[#E6E1D6]" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.95fr)]">
        <Skeleton className="h-[420px] w-full border border-[#E6E1D6] bg-[#F1ECE5]" />
        <Skeleton className="h-[420px] w-full border border-[#E6E1D6] bg-[#F1ECE5]" />
      </div>
    </div>
  );
}

export default function OrderTrackingPage({ params }: Props) {
  return (
    <div className="bg-[#F7F5F0]">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <Suspense fallback={<TrackingSkeleton />}>
          <TrackingContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
