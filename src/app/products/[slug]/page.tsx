import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { headers } from "next/headers";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { getProductBySlug } from "@/lib/catalog";
import { ReviewForm } from "@/components/products/review-form";
import { auth } from "@/lib/auth";

type Props = { params: Promise<{ slug: string }> };

async function ProductDetail({ params }: Props) {
  const { slug } = await params;
  const [product, session] = await Promise.all([
    getProductBySlug(slug),
    auth.api.getSession({ headers: await headers() }),
  ]);
  if (!product) notFound();

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
          {product.images[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt ?? product.name}
              fill
              className="object-contain p-4"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : null}
        </div>
        {product.images.length > 1 ? (
          <div className="grid grid-cols-4 gap-2">
            {product.images.slice(1).map((img) => (
              <div key={img.id} className="relative aspect-square overflow-hidden rounded-md border bg-muted">
                <Image src={img.url} alt={img.alt ?? product.name} fill className="object-contain p-1" sizes="10vw" />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <p className="text-sm text-muted-foreground">{product.categoryName}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{product.name}</h1>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-2xl font-semibold">{formatPrice(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
          ) : null}
          {product.isOffer && product.offerLabel ? <Badge>{product.offerLabel}</Badge> : null}
        </div>
        <p className="mt-4 text-muted-foreground">{product.description}</p>

        {product.variants.length ? (
          <div className="mt-6">
            <h2 className="mb-2 text-sm font-medium">Variants</h2>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <span key={v.id} className="rounded-md border px-3 py-1 text-sm">
                  {v.name}: {v.value}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex gap-3">
          <Button disabled>Add to Cart (Step 17)</Button>
          <Button variant="outline" disabled>Wishlist (Step 18)</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Cart/Wishlist actions will be wired in next steps.</p>

        <Card className="mt-8">
          <CardHeader><CardTitle>Reviews</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {product.reviews.length ? product.reviews.map((r) => (
              <div key={r.id} className="border-b pb-3 last:border-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{r.userName}</p>
                  <p className="text-sm text-muted-foreground">{r.rating}/5</p>
                </div>
                {r.comment ? <p className="text-sm text-muted-foreground">{r.comment}</p> : null}
                {r.imageUrl ? (
                  <div className="relative mt-2 h-28 w-28 overflow-hidden rounded-md border bg-muted">
                    <Image src={r.imageUrl} alt={`Review by ${r.userName}`} fill className="object-contain p-1" sizes="112px" />
                  </div>
                ) : null}
              </div>
            )) : <p className="text-sm text-muted-foreground">No reviews yet.</p>}
            <ReviewForm slug={product.slug} canReview={!!session?.user} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<DetailSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}
