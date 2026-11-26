import { Suspense } from "react";

import { HeroBanner } from "@/components/home/hero-banner";
import { ProductSection } from "@/components/home/product-section";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeaturedProducts, getOfferProducts, getTrendingProducts } from "@/lib/catalog";

function ProductSectionSkeleton({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
        <div className="mt-2 h-4 w-64 rounded bg-muted" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-square w-full rounded-xl" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
    </section>
  );
}

async function FeaturedProducts() {
  const products = await getFeaturedProducts(4);
  return (
    <ProductSection
      title="Featured Products"
      description="Handpicked products to get you started."
      products={products}
    />
  );
}

async function TrendingProducts() {
  const products = await getTrendingProducts(4);
  return (
    <ProductSection
      title="Trending Now"
      description="Popular picks people are loving right now."
      products={products}
    />
  );
}

async function OfferProducts() {
  const products = await getOfferProducts(4);
  return (
    <ProductSection
      title="Special Offers"
      description="Great deals you don't want to miss."
      products={products}
    />
  );
}

export default function Home() {
  return (
    <div>
      <HeroBanner />
      <Suspense fallback={<ProductSectionSkeleton title="Featured Products" />}>
        <FeaturedProducts />
      </Suspense>
      <Suspense fallback={<ProductSectionSkeleton title="Trending Now" />}>
        <TrendingProducts />
      </Suspense>
      <Suspense fallback={<ProductSectionSkeleton title="Special Offers" />}>
        <OfferProducts />
      </Suspense>
    </div>
  );
}
