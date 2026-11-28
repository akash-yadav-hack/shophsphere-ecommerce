import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { getAddressesForUser } from "@/lib/addresses";
import { getAccountSummary, getOrdersForUser } from "@/lib/orders";
import { getWishlistForUser } from "@/lib/wishlist";

import { AccountClient } from "./account-client";

async function AccountContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/account");

  const [summary, orders, wishlist, addresses] = await Promise.all([
    getAccountSummary(session.user.id),
    getOrdersForUser(session.user.id),
    getWishlistForUser(session.user.id),
    getAddressesForUser(session.user.id),
  ]);

  return (
    <AccountClient
      user={{
        name: session.user.name ?? null,
        email: session.user.email,
        createdAt: session.user.createdAt ? new Date(session.user.createdAt).toISOString() : null,
      }}
      summary={summary}
      orders={orders.map((order) => ({
        id: order.id,
        status: order.status,
        total: order.total,
        createdAt: new Date(order.createdAt).toISOString(),
        itemCount: order.itemCount,
        preview: order.preview,
      }))}
      wishlist={wishlist.map((item) => ({
        productId: item.productId,
        name: item.name,
        slug: item.slug,
        price: item.price,
        imageUrl: item.imageUrl,
        stock: item.stock,
      }))}
      addresses={addresses.map((a) => ({
        id: a.id,
        fullName: a.fullName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2,
        city: a.city,
        state: a.state,
        postalCode: a.postalCode,
        country: a.country,
        isDefault: a.isDefault,
      }))}
    />
  );
}

function AccountSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[30%_1fr]">
      <Skeleton className="h-[420px] w-full bg-[#E5E0D8]/50" />
      <div className="space-y-6">
        <Skeleton className="h-20 w-full bg-[#E5E0D8]/50" />
        <Skeleton className="h-40 w-full bg-[#E5E0D8]/50" />
        <Skeleton className="h-40 w-full bg-[#E5E0D8]/50" />
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <Suspense fallback={<AccountSkeleton />}>
        <AccountContent />
      </Suspense>
    </div>
  );
}
