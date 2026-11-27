import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
      <div className="rounded-xl border p-10 text-center">
        <p className="text-muted-foreground">Your wishlist is empty.</p>
        <Button asChild className="mt-4">
          <Link href="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.productId} className="overflow-hidden">
          <div className="relative aspect-square bg-muted">
            {item.imageUrl ? (
              <Image src={item.imageUrl} alt={item.name} fill className="object-contain p-2" sizes="25vw" />
            ) : null}
          </div>
          <CardContent className="space-y-3 p-4">
            <div>
              <Link href={`/products/${item.slug}`} className="font-medium hover:underline">
                {item.name}
              </Link>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{formatPrice(item.price)}</span>
                {item.compareAtPrice ? (
                  <span className="text-sm text-muted-foreground line-through">{formatPrice(item.compareAtPrice)}</span>
                ) : null}
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild size="sm" className="flex-1">
                <Link href={`/products/${item.slug}`}>View</Link>
              </Button>
              <RemoveWishlistButton productId={item.productId} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function WishlistSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="aspect-square w-full rounded-xl" />
      ))}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C3A77D]">Saved</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#29251F] sm:text-5xl">Wishlist</h1>
        <p className="mt-4 text-sm text-[#625F59] sm:text-base">Products you saved for later.</p>
      </div>
      <Suspense fallback={<WishlistSkeleton />}>
        <WishlistContent />
      </Suspense>
    </div>
  );
}
