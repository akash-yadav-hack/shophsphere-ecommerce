import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/catalog";

async function CategoriesGrid() {
  const categories = await getCategories();

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <Link key={category.id} href={`/categories/${category.slug}`} className="group block">
          <Card className="overflow-hidden transition-shadow group-hover:shadow-md">
            <div className="relative aspect-[4/3] bg-muted">
              {category.imageUrl ? (
                <Image
                  src={category.imageUrl}
                  alt={category.name}
                  fill
                  className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              ) : null}
            </div>
            <CardContent className="p-4">
              <h2 className="text-lg font-semibold">{category.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{category.description}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10 max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C3A77D]">Browse</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#29251F] sm:text-5xl">Shop by Category</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#625F59] sm:text-base">Explore thoughtfully curated collections designed for every style, space, and moment.</p>
      </div>
      <Suspense fallback={<CategoriesSkeleton />}>
        <CategoriesGrid />
      </Suspense>
    </div>
  );
}
