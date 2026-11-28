import { Suspense } from "react";

import { HeroBanner } from "@/components/home/hero-banner";
import { ProductSection } from "@/components/home/product-section";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeaturedProducts, getOfferProducts, getTrendingProducts } from "@/lib/catalog";

function ProductSectionSkeleton({ dark = false }: { dark?: boolean }) {
  return (
    <section className={dark ? "bg-[#141414]" : "bg-[#F8F6F2]"}>
      <div className="mx-auto max-w-[1600px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="mb-10">
          <Skeleton className={`h-3 w-28 ${dark ? "bg-white/10" : "bg-[#E5E0D8]"}`} />
          <Skeleton className={`mt-4 h-10 w-64 ${dark ? "bg-white/10" : "bg-[#E5E0D8]"}`} />
        </div>
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className={`aspect-[3/4] w-full ${dark ? "bg-white/10" : "bg-[#E5E0D8]"}`} />
              <Skeleton className={`h-3 w-20 ${dark ? "bg-white/10" : "bg-[#E5E0D8]"}`} />
              <Skeleton className={`h-5 w-40 ${dark ? "bg-white/10" : "bg-[#E5E0D8]"}`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function FeaturedProducts() {
  const products = await getFeaturedProducts(4);
  return (
    <ProductSection
      eyebrow="Curated Selection"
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
      eyebrow="The Edit"
      title="Trending Now"
      description="Popular picks our customers are discovering and loving right now."
      products={products}
      dark
    />
  );
}

async function OfferProducts() {
  const products = await getOfferProducts(4);
  return (
    <ProductSection
      eyebrow="Limited Run"
      title="Special Selection"
      description="Thoughtful pieces selected for the season."
      products={products}
    />
  );
}

export default function Home() {
  return (
    <div className="bg-[#F8F6F2]">
      <HeroBanner />
      <Suspense fallback={<ProductSectionSkeleton />}>
        <FeaturedProducts />
      </Suspense>
      <Suspense fallback={<ProductSectionSkeleton dark />}>
        <TrendingProducts />
      </Suspense>
      <Suspense fallback={<ProductSectionSkeleton />}>
        <OfferProducts />
      </Suspense>
    </div>
  );
}
