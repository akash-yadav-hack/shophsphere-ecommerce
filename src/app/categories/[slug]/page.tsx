import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductCard } from "@/components/products/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryBySlug, getProductsByCategorySlug } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

async function CategoryContent({ params }: Props) {
  const { slug } = await params;
  const [category, categoryProducts] = await Promise.all([
    getCategoryBySlug(slug),
    getProductsByCategorySlug(slug),
  ]);

  if (!category) notFound();

  return (
    <>
      <div className="mb-8">
        <p className="text-sm text-muted-foreground">Category</p>
        <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
        {category.description ? (
          <p className="mt-2 text-muted-foreground">{category.description}</p>
        ) : null}
      </div>

      {categoryProducts.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No products found in this category.</p>
      )}
    </>
  );
}

function CategorySkeleton() {
  return (
    <div>
      <Skeleton className="mb-2 h-4 w-20" />
      <Skeleton className="mb-2 h-9 w-48" />
      <Skeleton className="mb-8 h-4 w-72" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function CategoryDetailPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<CategorySkeleton />}>
        <CategoryContent params={params} />
      </Suspense>
    </div>
  );
}
