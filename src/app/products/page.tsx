import { Suspense } from "react";

import { ProductCard } from "@/components/products/product-card";
import { ProductFilters } from "@/components/products/product-filters";
import { Skeleton } from "@/components/ui/skeleton";
import { getFilteredProducts } from "@/lib/catalog";

type Props = {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: "newest" | "price-asc" | "price-desc" | "name";
    minPrice?: string;
    maxPrice?: string;
  }>;
};

async function ProductsGrid({ searchParams }: Props) {
  const params = await searchParams;
  const products = await getFilteredProducts(params);

  if (!products.length) {
    return <p className="text-sm text-[#6E6A65]">No products found. Try adjusting your filters.</p>;
  }

  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductsSkeleton() {
  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="aspect-[3/4] w-full bg-[#E5E0D8]" />
      ))}
    </div>
  );
}

async function Filters({ searchParams }: Props) {
  const params = await searchParams;
  return <ProductFilters {...params} />;
}

export default function ProductsPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 max-w-2xl border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">The Collection</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">All Products</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6E6A65] sm:text-base">Browse our curated selection, refine by category, and find pieces that fit your everyday style.</p>
      </div>

      <div className="mb-10">
        <Suspense fallback={<Skeleton className="h-40 w-full bg-[#E5E0D8]" />}>
          <Filters searchParams={searchParams} />
        </Suspense>
      </div>

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
