import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { headers } from "next/headers";

import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { getFilteredProducts, getProductBySlug } from "@/lib/catalog";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductPurchase } from "@/components/products/product-purchase";
import { ProductTabs } from "@/components/products/product-tabs";
import { auth } from "@/lib/auth";

type Props = { params: Promise<{ slug: string }> };

async function ProductDetail({ params }: Props) {
  const { slug } = await params;
  const [product, session, accessories, footwear] = await Promise.all([
    getProductBySlug(slug),
    auth.api.getSession({ headers: await headers() }),
    getFilteredProducts({ category: "accessories" }),
    getFilteredProducts({ category: "footwear" }),
  ]);
  if (!product) notFound();

  const related = [...accessories.slice(0, 2), ...footwear.slice(0, 2)].filter((p) => p.slug !== product.slug).slice(0, 4);
  const avgRating = product.reviews.length
    ? (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
    : "4.9";

  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-[55fr_45fr] lg:gap-12">
        <ProductGallery images={product.images} productName={product.name} />

        <div className="lg:self-start">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#6E6A65]">
            <Link href="/" className="hover:text-[#141414]">Home</Link>
            <span className="mx-1.5 text-[#A68A64]">/</span>
            <Link href={`/products?category=${product.categoryName.toLowerCase()}`} className="hover:text-[#141414]">
              {product.categoryName}
            </Link>
            <span className="mx-1.5 text-[#A68A64]">/</span>
            <span className="text-[#141414]">{product.name}</span>
          </p>

          <h1 className="mt-3 font-heading text-3xl font-medium leading-[1.05] tracking-tight text-[#141414] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-lg font-medium text-[#141414]">{formatPrice(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-sm text-[#6E6A65] line-through">{formatPrice(product.compareAtPrice)}</span>
            ) : null}
            <span className="h-3.5 w-px bg-[#E5E0D8]" aria-hidden="true" />
            <a href="#product-tabs" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">
              {avgRating} <span className="text-[#A68A64]">★</span> ({product.reviews.length} {product.reviews.length === 1 ? "Review" : "Reviews"})
            </a>
          </div>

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

          <ProductTabs
            description={product.description}
            reviews={product.reviews}
            slug={product.slug}
            canReview={!!session?.user}
          />
        </div>
      </div>

      {related.length > 0 ? (
        <section className="border-t border-[#E5E0D8] pt-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#141414]">
              Complete The Look
            </h2>
            <Link href="/products" className="text-[10px] uppercase tracking-[0.14em] text-[#6E6A65] hover:text-[#141414]">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {related.map((item) => (
              <Link key={item.id} href={`/products/${item.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 640px) 50vw, 25vw"
                    />
                  ) : null}
                </div>
                <p className="mt-2.5 line-clamp-1 font-heading text-sm text-[#141414]">{item.name}</p>
                <p className="mt-0.5 text-xs text-[#6E6A65]">{formatPrice(item.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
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
