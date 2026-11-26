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
    return <p className="text-muted-foreground">No products found. Try adjusting your filters.</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="aspect-square w-full rounded-xl" />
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <p className="mt-2 text-muted-foreground">Browse all products, search, sort, and filter.</p>
      </div>

      <div className="mb-8">
        <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
          <Filters searchParams={searchParams} />
        </Suspense>
      </div>

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
