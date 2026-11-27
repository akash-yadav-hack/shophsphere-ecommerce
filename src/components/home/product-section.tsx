import Link from "next/link";
import { ArrowRight } from "lucide-react";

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
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C3A77D]">ShopSphere Edit</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#29251F] sm:text-[2.5rem] sm:leading-[1.1]">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#625F59] sm:text-base">{description}</p>
        </div>
        <Button variant="outline" asChild className="w-fit rounded-none border-[#DED7CB] bg-transparent px-6 text-[#29251F] hover:bg-[#DED7CB]/40">
          <Link href={href}>View all <ArrowRight className="ml-1 h-4 w-4" /></Link>
        </Button>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
