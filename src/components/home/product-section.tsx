import Link from "next/link";

import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "@/components/products/product-card";
import { cn } from "@/lib/utils";

export function ProductSection({
  eyebrow = "ShopSphere Edit",
  title,
  description,
  products,
  href = "/products",
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  products: ProductCardData[];
  href?: string;
  dark?: boolean;
}) {
  if (!products.length) {
    return (
      <section className={cn("border-t border-[#E5E0D8]", dark ? "bg-[#141414] text-[#F8F6F2]" : "bg-[#F8F6F2] text-[#141414]")}>
        <div className="mx-auto max-w-[1600px] px-6 py-16 lg:px-10 lg:py-20">
          <p className={cn("text-[11px] uppercase tracking-[0.12em]", "text-[#A68A64]")}>{eyebrow}</p>
          <h2 className="mt-3 font-heading text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl">{title}</h2>
          <p className={cn("mt-4 text-sm leading-relaxed sm:text-base", dark ? "text-[#F8F6F2]/70" : "text-[#6E6A65]")}>
            Products are unavailable right now. If this is a deployed environment, verify <code>DATABASE_URL</code>, run migrations/seed, and check server logs for <code>[catalog]</code> errors.
          </p>
        </div>
      </section>
    );
  }
  return (
    <section className={cn("border-t border-[#E5E0D8]", dark ? "bg-[#141414] text-[#F8F6F2]" : "bg-[#F8F6F2] text-[#141414]")}>
      <div className="mx-auto max-w-[1600px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className={cn("text-[11px] uppercase tracking-[0.12em]", dark ? "text-[#A68A64]" : "text-[#A68A64]")}>{eyebrow}</p>
            <h2 className="mt-3 font-heading text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl">{title}</h2>
            <p className={cn("mt-4 text-sm leading-relaxed sm:text-base", dark ? "text-[#F8F6F2]/70" : "text-[#6E6A65]")}>{description}</p>
          </div>
          <Link href={href} className={cn("text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 decoration-[#A68A64]/60", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>
            View All
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} dark={dark} />
          ))}
        </div>
      </div>
    </section>
  );
}
