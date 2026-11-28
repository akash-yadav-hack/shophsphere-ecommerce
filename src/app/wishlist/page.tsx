import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { getWishlistForUser } from "@/lib/wishlist";
import { RemoveWishlistButton } from "./remove-wishlist-button";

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

  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.productId} className="group">
          <Link href={`/products/${item.slug}`} className="relative block aspect-[3/4] overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
            {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" sizes="25vw" /> : null}
          </Link>
          <div className="space-y-2 pt-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Saved Piece</p>
            <Link href={`/products/${item.slug}`} className="block font-heading text-2xl leading-tight text-[#141414] hover:opacity-70 line-clamp-1">{item.name}</Link>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-sm text-[#141414]">{formatPrice(item.price)}</span>
              <RemoveWishlistButton productId={item.productId} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function WishlistSkeleton() {
  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="aspect-[3/4] w-full bg-[#E5E0D8]" />
      ))}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Your Selection</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">Wishlist</h1>
        <p className="mt-4 text-sm text-[#6E6A65]">Products you saved for later.</p>
      </div>
      <Suspense fallback={<WishlistSkeleton />}>
        <WishlistContent />
      </Suspense>
    </div>
  );
}