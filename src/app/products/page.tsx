import { Suspense } from "react";

import { ProductCard } from "@/components/products/product-card";
import { ProductFilters } from "@/components/products/product-filters";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories, getFilteredProducts } from "@/lib/catalog";

type Props = {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: "newest" | "price-asc" | "price-desc" | "name";
    minPrice?: string;
    maxPrice?: string;
    view?: "4" | "2";
  }>;
};

async function ProductsGrid({ searchParams }: Props) {
  const params = await searchParams;
  const products = await getFilteredProducts(params);
  const isTwoCol = params.view === "2";

  if (!products.length) {
    return <p className="text-sm text-[#6E6A65]">No products found. Try adjusting your filters.</p>;
  }

  return (
    <div
      className={
        isTwoCol
          ? "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-7 sm:gap-y-10"
          : "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-7 sm:gap-y-10 lg:grid-cols-4"
      }
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-7 sm:gap-y-12 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="aspect-[3/4] w-full bg-[#E5E0D8]/60" />
          <Skeleton className="h-2.5 w-20 bg-[#E5E0D8]/60" />
          <Skeleton className="h-5 w-3/4 bg-[#E5E0D8]/60" />
          <Skeleton className="h-4 w-16 bg-[#E5E0D8]/60" />
        </div>
      ))}
    </div>
  );
}

async function Filters({ searchParams }: Props) {
  const [params, categories] = await Promise.all([searchParams, getCategories()]);
  return <ProductFilters categories={categories} {...params} />;
}

export default function ProductsPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-5 lg:px-10 lg:py-7">
      <div className="py-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A65]">
          Home <span className="mx-1.5 text-[#A68A64]">/</span> All Products
        </p>
        <h1 className="mt-2 font-heading text-4xl font-medium tracking-tight text-[#141414] sm:text-5xl">All Products</h1>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[#6E6A65] sm:text-sm">
          A considered selection of pieces designed for everyday elegance.
        </p>
      </div>

      <div className="mb-7">
        <Suspense fallback={<Skeleton className="h-12 w-full bg-[#E5E0D8]/50" />}>
          <Filters searchParams={searchParams} />
        </Suspense>
      </div>

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
