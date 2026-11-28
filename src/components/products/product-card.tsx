"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { authClient } from "@/lib/auth-client";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function ProductCard({ product, dark = false }: { product: ProductCardData; dark?: boolean }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { data: session } = authClient.useSession();
  const [wishActive, setWishActive] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!session?.user) {
      router.push("/sign-in");
      return;
    }
    if (wishLoading) return;
    setWishLoading(true);
    try {
      const res = await fetch(wishActive ? `/api/wishlist/${product.id}` : "/api/wishlist", {
        method: wishActive ? "DELETE" : "POST",
        headers: wishActive ? undefined : { "Content-Type": "application/json" },
        body: wishActive ? undefined : JSON.stringify({ productId: product.id }),
      });
      if (!res.ok) throw new Error("Request failed");
      setWishActive(!wishActive);
      toast.success(wishActive ? "Removed from wishlist" : "Added to wishlist");
    } catch {
      toast.error("Could not update wishlist");
    } finally {
      setWishLoading(false);
    }
  }

  async function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (adding) return;
    if (product.stock <= 0) {
      toast.error("Out of stock");
      return;
    }
    setAdding(true);
    try {
      await addItem({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.imageUrl,
        variantId: null,
        variantLabel: null,
        stock: Math.max(1, product.stock),
        quantity: 1,
      });
      toast.success("Added to bag");
    } catch {
      toast.error("Could not add to bag");
    } finally {
      setAdding(false);
    }
  }

  return (
    <Link href={`/products/${product.slug}`} className="group block h-full">
      <div className={cn("h-full", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>
        <div className={cn("relative aspect-[3/4] overflow-hidden", dark ? "bg-[#1E1E1E]" : "bg-[#EFECE6]")}>
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          ) : null}

          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={wishActive ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "absolute right-3 top-3 flex h-9 w-9 items-center justify-center border transition-colors",
              dark ? "border-white/20 bg-[#141414]/60 text-[#F8F6F2] hover:bg-[#141414]" : "border-[#E5E0D8]/80 bg-[#F8F6F2]/85 text-[#141414] hover:border-[#141414]",
            )}
          >
            <Heart className={cn("h-4 w-4", wishActive && "fill-current text-[#A68A64]")} strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={quickAdd}
            disabled={adding}
            className={cn(
              "absolute inset-x-0 bottom-0 translate-y-full px-4 py-3 text-[10px] uppercase tracking-[0.14em] transition-transform duration-300 group-hover:translate-y-0 focus-visible:translate-y-0",
              dark ? "bg-[#F8F6F2]/92 text-[#141414]" : "bg-[#141414]/92 text-[#F8F6F2]",
              adding && "opacity-70",
            )}
          >
            {adding ? "Adding..." : "Quick Add"}
          </button>
        </div>

        <div className="space-y-2 pt-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">
            {product.isOffer ? "New Season" : product.categoryName}
          </p>
          <h3 className={cn("line-clamp-1 font-heading text-lg leading-tight", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>{product.name}</h3>
          <div className="flex items-center gap-2 pt-0.5">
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
