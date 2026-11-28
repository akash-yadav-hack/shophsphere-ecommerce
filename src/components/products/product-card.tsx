import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function ProductCard({ product, dark = false }: { product: ProductCardData; dark?: boolean }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block h-full">
      <div className={cn("h-full", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>
        <div className={cn("relative aspect-[3/4] overflow-hidden border", dark ? "border-white/15 bg-[#1E1E1E]" : "border-[#E5E0D8] bg-[#EFEAE2]")}>
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          ) : null}
          {product.isOffer ? (
            <span className={cn("absolute left-3 top-3 border px-2 py-1 text-[10px] uppercase tracking-[0.12em]", dark ? "border-white/20 bg-[#141414]/80 text-[#F8F6F2]" : "border-[#E5E0D8] bg-[#F8F6F2]/92 text-[#141414]")}>
              Limited Run
            </span>
          ) : null}
        </div>
        <div className="space-y-2 pt-4">
          <p className={cn("text-[11px] uppercase tracking-[0.12em]", dark ? "text-[#F8F6F2]/60" : "text-[#6E6A65]")}>{product.categoryName}</p>
          <h3 className={cn("line-clamp-1 font-heading text-2xl leading-tight", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>{product.name}</h3>
          <div className="flex items-center gap-2 pt-1">
            <span className={cn("text-sm", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>{formatPrice(product.price)}</span>
            {product.compareAtPrice ? (
              <span className={cn("text-sm line-through", dark ? "text-[#F8F6F2]/45" : "text-[#6E6A65]")}>
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}
