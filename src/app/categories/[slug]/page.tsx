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
      <div className="mb-10 max-w-2xl border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Category</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">{category.name}</h1>
        {category.description ? (
          <p className="mt-4 text-sm leading-relaxed text-[#6E6A65] sm:text-base">{category.description}</p>
        ) : null}
      </div>

      {categoryProducts.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#6E6A65]">No products found in this category.</p>
      )}
    </>
  );
}

function CategorySkeleton() {
  return (
    <div>
      <Skeleton className="mb-2 h-3 w-20 bg-[#E5E0D8]" />
      <Skeleton className="mb-4 h-12 w-56 bg-[#E5E0D8]" />
      <Skeleton className="mb-10 h-4 w-72 bg-[#E5E0D8]" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[3/4] w-full bg-[#E5E0D8]" />
        ))}
      </div>
    </div>
  );
}

export default function CategoryDetailPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <Suspense fallback={<CategorySkeleton />}>
        <CategoryContent params={params} />
      </Suspense>
    </div>
  );
}
