"use client";

import { useState } from "react";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { WishlistButton } from "@/components/products/wishlist-button";

type Variant = { id: string; name: string; value: string; stock: number };

const colorOptions = [
  { name: "Onyx Black", hex: "#141414" },
  { name: "Warm Sand", hex: "#D6C7B2" },
  { name: "Olive", hex: "#5C6449" },
] as const;

export function ProductPurchase({
  product,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    price: string;
    stock: number;
    imageUrl: string | null;
    variants: Variant[];
  };
}) {
  const { addItem } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants[0]?.id ?? null,
  );
  const [selectedColor, setSelectedColor] = useState<string>(colorOptions[0].name);

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) ?? null;
  const effectiveStock = selectedVariant?.stock ?? product.stock;
  const outOfStock = effectiveStock <= 0;

  async function handleAddToCart() {
    if (outOfStock) return;
    try {
      await addItem({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        imageUrl: product.imageUrl,
        variantId: selectedVariant?.id ?? null,
        variantLabel: selectedVariant ? `${selectedVariant.name}: ${selectedVariant.value}` : null,
        stock: effectiveStock,
        quantity: 1,
      });
      toast.success("Added to cart");
    } catch {
      toast.error("Could not add to cart");
    }
  }

  return (
    <div className="mt-6 space-y-5">
      <div>
        <p className="mb-2.5 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">
          Color — <span className="text-[#141414]">{selectedColor}</span>
        </p>
        <div className="flex items-center gap-2.5">
          {colorOptions.map((color) => {
            const active = selectedColor === color.name;
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color.name)}
                aria-label={`Select ${color.name}`}
                aria-pressed={active}
                title={color.name}
                className={`h-6 w-6 rounded-full border transition-all ${
                  active ? "scale-110 border-[#141414] ring-1 ring-[#A68A64] ring-offset-2 ring-offset-[#FAF8F5]" : "border-[#E5E0D8] opacity-80 hover:opacity-100"
                }`}
                style={{ backgroundColor: color.hex }}
              />
            );
          })}
        </div>
      </div>

      {product.variants.length ? (
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">
              {selectedVariant ? `${selectedVariant.name} — ${selectedVariant.value}` : "Select Size"}
            </p>
            <a href="#product-tabs" className="text-[10px] uppercase tracking-[0.12em] text-[#6E6A65] underline decoration-[#A68A64]/60 underline-offset-4 hover:text-[#141414]">
              Size Guide
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const active = v.id === selectedVariantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`min-w-[48px] border px-3.5 py-2 text-[11px] uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? "border-[#141414] bg-[#141414] text-white"
                      : "border-[#E5E0D8] text-[#141414] hover:border-[#141414]"
                  }`}
                >
                  {v.value}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={handleAddToCart} disabled={outOfStock} className="h-11 flex-1 bg-[#141414] text-[11px] uppercase tracking-[0.16em] text-white hover:bg-[#141414]/90">
          {outOfStock ? "Out of stock" : "Add to Bag"}
        </Button>
        <div className="sm:w-auto">
          <WishlistButton productId={product.id} />
        </div>
      </div>

      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#6E6A65]">
        <span className={`h-2 w-2 rounded-full ${outOfStock ? "bg-stone-400" : "bg-emerald-600"}`} aria-hidden="true" />
        <span>{outOfStock ? "Currently unavailable" : "In Stock · Ready to Ship"}</span>
      </div>
    </div>
  );
}
