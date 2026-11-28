import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { headers } from "next/headers";

import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { getProductBySlug } from "@/lib/catalog";
import { ProductPurchase } from "@/components/products/product-purchase";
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
    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
      <div className="space-y-4">
        <div className="relative aspect-[3/4] overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
          {product.images[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt ?? product.name}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 60vw"
              priority
            />
          ) : null}
        </div>
        {product.images.length > 1 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
            {product.images.slice(1).map((img) => (
              <div key={img.id} className="relative aspect-[3/4] overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
                <Image src={img.url} alt={img.alt ?? product.name} fill className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">{product.categoryName}</p>
        <h1 className="mt-4 font-heading text-4xl font-medium leading-[0.95] tracking-tight text-[#141414] sm:text-5xl">{product.name}</h1>
        <div className="mt-4 flex items-center gap-3">
          <span className="text-lg text-[#141414]">{formatPrice(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-sm text-[#6E6A65] line-through">{formatPrice(product.compareAtPrice)}</span>
          ) : null}
          {product.isOffer ? <span className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Limited Run</span> : null}
        </div>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-[#6E6A65]">{product.description}</p>

        <ProductPurchase
          product={{
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            stock: product.stock,
            imageUrl: product.images[0]?.url ?? null,
            variants: product.variants,
          }}
        />

        <div className="mt-10 border-t border-[#E5E0D8]">
          <details className="border-b border-[#E5E0D8] py-4" open>
            <summary className="cursor-pointer list-none text-[11px] uppercase tracking-[0.12em] text-[#141414]">Details & Craftsmanship</summary>
            <p className="pt-4 text-sm leading-relaxed text-[#6E6A65]">{product.description}</p>
          </details>
          <details className="border-b border-[#E5E0D8] py-4">
            <summary className="cursor-pointer list-none text-[11px] uppercase tracking-[0.12em] text-[#141414]">Care</summary>
            <p className="pt-4 text-sm leading-relaxed text-[#6E6A65]">Handle with care. Follow garment label instructions to preserve fabric, shape, and finish.</p>
          </details>
        </div>

        <div className="mt-10 border-t border-[#E5E0D8] pt-8">
          <h2 className="font-heading text-3xl font-medium text-[#141414]">Reviews</h2>
          <div className="mt-6 space-y-5">
            {product.reviews.length ? product.reviews.map((r) => (
              <div key={r.id} className="border-b border-[#E5E0D8] pb-5 last:border-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#141414]">{r.userName}</p>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">{r.rating}/5</p>
                </div>
                {r.comment ? <p className="mt-2 text-sm leading-relaxed text-[#6E6A65]">{r.comment}</p> : null}
                {r.imageUrl ? (
                  <div className="relative mt-3 h-28 w-28 overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
                    <Image src={r.imageUrl} alt={`Review by ${r.userName}`} fill className="object-cover" sizes="112px" />
                  </div>
                ) : null}
              </div>
            )) : <p className="text-sm text-[#6E6A65]">No reviews yet.</p>}
            <ReviewForm slug={product.slug} canReview={!!session?.user} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
      <Skeleton className="aspect-[3/4] w-full bg-[#E5E0D8]" />
      <div className="space-y-3">
        <Skeleton className="h-3 w-24 bg-[#E5E0D8]" />
        <Skeleton className="h-12 w-3/4 bg-[#E5E0D8]" />
        <Skeleton className="h-6 w-32 bg-[#E5E0D8]" />
        <Skeleton className="h-24 w-full bg-[#E5E0D8]" />
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-10 lg:px-10 lg:py-14">
      <Suspense fallback={<DetailSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
    </div>
  );
}
