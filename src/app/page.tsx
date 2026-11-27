import { Suspense } from "react";

import { HeroBanner } from "@/components/home/hero-banner";
import { ProductSection } from "@/components/home/product-section";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeaturedProducts, getOfferProducts, getTrendingProducts } from "@/lib/catalog";

function ProductSectionSkeleton({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mb-8 sm:mb-10">
        <Skeleton className="h-3 w-28 rounded bg-[#DED7CB]" />
        <Skeleton className="mt-4 h-10 w-64 rounded bg-[#DED7CB]" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full rounded bg-[#DED7CB]" />
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-4">
            <Skeleton className="aspect-[4/5] w-full rounded-xl bg-[#DED7CB]" />
            <Skeleton className="h-3 w-20 rounded bg-[#DED7CB]" />
            <Skeleton className="h-5 w-40 rounded bg-[#DED7CB]" />
            <Skeleton className="h-4 w-24 rounded bg-[#DED7CB]" />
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
      description="Handpicked essentials chosen for quality, comfort, and timeless appeal."
      products={products}
    />
  );
}

async function TrendingProducts() {
  const products = await getTrendingProducts(4);
  return (
    <ProductSection
      title="Trending Now"
      description="Popular picks our customers are discovering and loving right now."
      products={products}
    />
  );
}

async function OfferProducts() {
  const products = await getOfferProducts(4);
  return (
    <ProductSection
      title="Special Offers"
      description="Thoughtful selections at prices worth pausing for."
      products={products}
    />
  );
}

export default function Home() {
  return (
    <div className="bg-[#F5F1E9]">
      <HeroBanner />
      <Suspense fallback={<ProductSectionSkeleton title="Featured Products" />}>
        <FeaturedProducts />
      </Suspense>
      <div className="border-y border-[#DED7CB] bg-[#DED7CB]/35">
        <Suspense fallback={<ProductSectionSkeleton title="Trending Now" />}>
          <TrendingProducts />
        </Suspense>
      </div>
      <Suspense fallback={<ProductSectionSkeleton title="Special Offers" />}>
        <OfferProducts />
      </Suspense>
    </div>
  );
}
