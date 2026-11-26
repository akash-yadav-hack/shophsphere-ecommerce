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
    <div className="mt-6 space-y-4">
      {product.variants.length ? (
        <div>
          <h2 className="mb-2 text-sm font-medium">Variants</h2>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const active = v.id === selectedVariantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`rounded-md border px-3 py-1 text-sm transition-colors ${
                    active ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent"
                  }`}
                >
                  {v.name}: {v.value}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="flex gap-3">
        <Button onClick={handleAddToCart} disabled={outOfStock}>
          {outOfStock ? "Out of stock" : "Add to Cart"}
        </Button>
        <WishlistButton productId={product.id} />
      </div>
      <p className="text-xs text-muted-foreground">
        {selectedVariant ? `Selected: ${selectedVariant.name}: ${selectedVariant.value}. ` : ""}
        Stock: {effectiveStock}
      </p>
    </div>
  );
}
