import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "@/components/products/product-card";

export function ProductSection({
  title,
  description,
  products,
  href = "/products",
}: {
  title: string;
  description: string;
  products: ProductCardData[];
  href?: string;
}) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={href}>View all</Link>
        </Button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
