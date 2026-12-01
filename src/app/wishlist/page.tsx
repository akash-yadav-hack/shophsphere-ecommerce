import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { getWishlistForUser } from "@/lib/wishlist";
import { WishlistClient } from "./wishlist-client";

async function WishlistContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/wishlist");

  const items = await getWishlistForUser(session.user.id);

  if (!items.length) {
    return (
      <div className="border border-[#E5E0D8] p-12 text-center">
        <p className="text-sm text-[#6E6A65]">Your wishlist is empty.</p>
        <Button asChild className="mt-6 bg-[#141414] text-white hover:bg-[#141414]/90">
          <Link href="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  return <WishlistClient items={items} />;
}

function WishlistSkeleton() {
  return (
    <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="aspect-square w-full bg-[#E5E0D8]" />
      ))}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-5 lg:px-10 lg:py-7">
      <div className="py-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A65]">
          Home <span className="mx-1.5 text-[#A68A64]">/</span> Wishlist
        </p>
        <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[#A68A64]">Your Selection</p>
        <h1 className="mt-1.5 font-heading text-4xl font-medium tracking-tight text-[#141414] sm:text-5xl">Wishlist</h1>
        <p className="mx-auto mt-2 text-xs text-[#6E6A65] sm:text-sm">Products you saved for later.</p>
      </div>
      <Suspense fallback={<WishlistSkeleton />}>
        <WishlistContent />
      </Suspense>
    </div>
  );
}