"use client";

import { useState } from "react";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { WishlistButton } from "@/components/products/wishlist-button";

type Variant = { id: string; name: string; value: string; stock: number };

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
    <div className="mt-8 space-y-6">
      {product.variants.length ? (
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">
            {selectedVariant ? `${selectedVariant.name} — ${selectedVariant.value}` : "Select Option"}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const active = v.id === selectedVariantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`min-w-[52px] border px-4 py-2.5 text-[11px] uppercase tracking-[0.1em] transition-colors ${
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

      <div className="flex gap-3">
        <Button onClick={handleAddToCart} disabled={outOfStock} className="h-12 flex-1 bg-[#141414] text-white hover:bg-[#141414]/90">
          {outOfStock ? "Out of stock" : "Add to Bag"}
        </Button>
        <WishlistButton productId={product.id} />
      </div>
      <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">
        {outOfStock ? "Currently unavailable" : `In stock: ${effectiveStock}`}
      </p>
    </div>
  );
}
