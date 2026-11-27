import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/catalog";

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block h-full">
      <Card className="h-full overflow-hidden border-[#DED7CB] bg-white shadow-none transition-colors duration-300 group-hover:border-[#C3A77D]/50">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#F5F1E9]">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          ) : null}
          {product.isOffer && product.offerLabel ? (
            <Badge className="absolute left-3 top-3 rounded-none bg-[#78816B] px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] text-white hover:bg-[#78816B]">
              {product.offerLabel}
            </Badge>
          ) : null}
        </div>
        <CardContent className="space-y-2 p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#625F59]">{product.categoryName}</p>
          <h3 className="line-clamp-1 font-sans text-[15px] font-medium text-[#29251F]">{product.name}</h3>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[15px] font-medium text-[#29251F]">{formatPrice(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-sm text-[#625F59] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
