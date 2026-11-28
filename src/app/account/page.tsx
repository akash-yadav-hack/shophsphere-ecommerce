import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { formatOrderDate, getAccountSummary, getOrdersForUser } from "@/lib/orders";

async function AccountContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/account");

  const [summary, orders] = await Promise.all([
    getAccountSummary(session.user.id),
    getOrdersForUser(session.user.id),
  ]);
  const firstName = session.user.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-14">
      <div className="border border-[#E5E0D8] bg-white p-8 sm:p-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Your Account</p>
        <h2 className="mt-4 font-heading text-4xl text-[#141414]">Hello, {firstName}.</h2>
        <p className="mt-3 text-sm text-[#6E6A65]">{session.user.email}</p>
        {session.user.createdAt ? (
          <p className="mt-1 text-xs text-[#6E6A65]">Member since {formatOrderDate(new Date(session.user.createdAt))}</p>
        ) : null}
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Link href="/orders" className="border border-[#E5E0D8] bg-white p-6 transition-colors hover:border-[#A68A64]">
          <p className="text-4xl font-heading text-[#141414]">{summary.orders}</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Orders</p>
        </Link>
        <Link href="/wishlist" className="border border-[#E5E0D8] bg-white p-6 transition-colors hover:border-[#A68A64]">
          <p className="text-4xl font-heading text-[#141414]">{summary.wishlist}</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Saved pieces</p>
        </Link>
        <Link href="/returns" className="border border-[#E5E0D8] bg-white p-6 transition-colors hover:border-[#A68A64]">
          <p className="text-4xl font-heading text-[#141414]">{summary.returns}</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Return requests</p>
        </Link>
      </div>

      <div>
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#E5E0D8] pb-4">
          <h2 className="font-heading text-3xl text-[#141414]">Recent orders</h2>
          <Link href="/orders" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">
            View all
          </Link>
        </div>
        {orders.length === 0 ? (
          <div className="border border-[#E5E0D8] bg-white p-10 text-center">
            <p className="text-sm text-[#6E6A65]">You haven&apos;t placed an order yet.</p>
            <Button asChild className="mt-6 bg-[#141414] text-white hover:bg-[#141414]/90">
              <Link href="/products">Explore the collection</Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E0D8] border border-[#E5E0D8] bg-white">
            {orders.slice(0, 3).map((order) => (
              <Link key={order.id} href={`/orders/${order.id}`} className="flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:bg-[#F8F6F2]">
                <div>
                  <p className="font-mono text-xs text-[#141414]">{order.id}</p>
                  <p className="mt-1 text-xs text-[#6E6A65]">
                    {formatOrderDate(new Date(order.createdAt))} · {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-xs uppercase tracking-[0.12em] text-[#A68A64]">{order.status}</span>
                  <span className="text-sm text-[#141414]">{formatPrice(order.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-[#E5E0D8] pt-8">
        <h2 className="font-heading text-2xl text-[#141414]">Account settings</h2>
        <p className="mt-2 text-sm text-[#6E6A65]">Reset your password or review your saved pieces.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant="outline" asChild className="border-[#141414] hover:bg-[#141414] hover:text-white">
            <Link href="/forgot-password">Reset password</Link>
          </Button>
          <Button variant="outline" asChild className="border-[#E5E0D8] hover:border-[#141414]">
            <Link href="/wishlist">My wishlist</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="space-y-14">
      <Skeleton className="h-48 w-full bg-[#E5E0D8]/50" />
      <div className="grid gap-6 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full bg-[#E5E0D8]/50" />
        ))}
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Your Space</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">Account</h1>
        <p className="mt-4 text-sm text-[#6E6A65]">Manage your orders, saved pieces, and preferences.</p>
      </div>
      <Suspense fallback={<AccountSkeleton />}>
        <AccountContent />
      </Suspense>
    </div>
  );
}
