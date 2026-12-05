import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/catalog";

async function CategoriesGrid() {
  const categories = await getCategories();

  if (!categories.length) {
    return (
      <div className="border border-[#E5E0D8] bg-[#FAF8F5] p-6 text-sm text-[#6E6A65]">
        No categories are available right now. If this is a deployed environment, verify <code>DATABASE_URL</code>, run migrations/seed, and check server logs for <code>[catalog]</code> errors.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
      {categories.map((category) => (
        <Link key={category.id} href={`/categories/${category.slug}`} className="group block">
          <div className="relative aspect-[3/4] overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
            {category.imageUrl ? (
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 50vw, 33vw"
              />
            ) : null}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,20,20,0)_40%,rgba(20,20,20,0.45)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#F8F6F2]/75 sm:text-[11px]">Collection</p>
              <h2 className="mt-1.5 font-heading text-xl font-medium text-[#F8F6F2] sm:mt-2 sm:text-3xl">{category.name}</h2>
            </div>
          </div>
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#6E6A65] sm:mt-4 sm:text-sm">{category.description}</p>
        </Link>
      ))}
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-[3/4] w-full bg-[#E5E0D8]" />
          <Skeleton className="h-4 w-full bg-[#E5E0D8]" />
        </div>
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 max-w-2xl border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Browse</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">Shop by Category</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#6E6A65] sm:text-base">Explore thoughtfully curated collections designed for every style and moment.</p>
      </div>
      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoriesGrid />
      </Suspense>
    </div>
  );
}
