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

const quickSizes = ["S", "M", "L", "XL"] as const;
const colorSwatches = [
  { name: "Olive", hex: "#5C6449" },
  { name: "Navy", hex: "#1E2A38" },
  { name: "Sand", hex: "#D6C7B2" },
] as const;

export function ProductCard({ product, dark = false }: { product: ProductCardData; dark?: boolean }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { data: session } = authClient.useSession();
  const [wishActive, setWishActive] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>(colorSwatches[0].name);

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

  async function quickAdd(e: React.MouseEvent, size?: string) {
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
        variantLabel: size ? `${size} / ${selectedColor}` : null,
        stock: Math.max(1, product.stock),
        quantity: 1,
      });
      toast.success(size ? `Added size ${size} to bag` : "Added to bag");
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
          ) : (
            <div className={cn("absolute inset-0 flex items-end p-4", dark ? "bg-[#1E1E1E] text-[#F8F6F2]/60" : "bg-[#EFECE6] text-[#6E6A65]")}>
              <span className="text-[10px] uppercase tracking-[0.14em]">Image unavailable</span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={wishActive ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "absolute right-3 top-3 flex h-8 w-8 items-center justify-center border transition-all duration-200",
              wishActive
                ? "border-[#A68A64]/60 bg-[#FAF8F5] text-[#A68A64]"
                : dark
                  ? "border-white/20 bg-[#141414]/60 text-[#F8F6F2] hover:bg-[#141414]"
                  : "border-[#E5E0D8]/80 bg-[#FAF8F5]/85 text-[#141414] hover:border-[#A68A64] hover:text-[#A68A64]",
            )}
          >
            <Heart className={cn("h-3.5 w-3.5 transition-transform duration-200", wishActive && "scale-105 fill-[#A68A64] text-[#A68A64]")} strokeWidth={1.5} />
          </button>

          <div
            className={cn(
              "absolute inset-x-0 bottom-0 border-t px-3 py-2.5 backdrop-blur-md transition-all duration-300 md:translate-y-full md:group-hover:translate-y-0 md:group-focus-within:translate-y-0",
              dark ? "border-white/15 bg-[#141414]/75 text-[#F8F6F2]" : "border-[#E5E0D8]/80 bg-[#FAF8F5]/92 text-[#141414]",
              adding && "opacity-70",
            )}
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={(e) => quickAdd(e)}
                disabled={adding}
                className="inline-flex min-h-8 items-center justify-start text-[10px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-[#A68A64]"
              >
                {adding ? "Adding..." : "Quick Add"}
              </button>
              <div className="flex items-center gap-1.5 sm:gap-2">
                {quickSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={adding}
                    onClick={(e) => quickAdd(e, size)}
                    className="inline-flex min-h-8 min-w-7 items-center justify-center px-1.5 py-1 text-[10px] uppercase tracking-[0.1em] opacity-85 transition-all hover:opacity-100 hover:underline hover:decoration-[#A68A64] hover:underline-offset-4"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 pt-3.5">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">
            {product.isOffer ? "New Season" : product.categoryName}
          </p>
          <h3 className={cn("line-clamp-1 font-heading text-base leading-tight sm:text-lg", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>{product.name}</h3>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <span className={cn("text-sm", dark ? "text-[#F8F6F2]" : "text-[#141414]")}>{formatPrice(product.price)}</span>
              {product.compareAtPrice ? (
                <span className={cn("text-sm line-through", dark ? "text-[#F8F6F2]/45" : "text-[#6E6A65]")}>
                  {formatPrice(product.compareAtPrice)}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1.5" role="group" aria-label="Color options">
              {colorSwatches.map((swatch) => {
                const active = selectedColor === swatch.name;
                return (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColor(swatch.name);
                    }}
                    title={swatch.name}
                    aria-label={`Select ${swatch.name}`}
                    aria-pressed={active}
                    className={cn(
                      "h-2 w-2 rounded-full transition-transform",
                      active ? "scale-125 ring-1 ring-[#A68A64] ring-offset-1 ring-offset-[#FAF8F5]" : "opacity-75 hover:opacity-100",
                    )}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
