"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Columns2, LayoutGrid, X } from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export type WishlistItem = {
  productId: string;
  slug: string;
  name: string;
  price: string | number;
  imageUrl: string | null;
};

const colorDots = ["#5C6449", "#1E2A38", "#D6C7B2"] as const;

export function WishlistClient({ items }: { items: WishlistItem[] }) {
  const { addItem } = useCart();
  const [removedIds, setRemovedIds] = useState<Record<string, true>>({});
  const [columns, setColumns] = useState<2 | 4>(4);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [movingAll, setMovingAll] = useState(false);

  const visibleItems = useMemo(
    () => items.filter((item) => !removedIds[item.productId]),
    [items, removedIds],
  );

  async function removeItem(e: React.MouseEvent, productId: string) {
    e.preventDefault();
    e.stopPropagation();
    if (removingId) return;

    setRemovingId(productId);
    setRemovedIds((prev) => ({ ...prev, [productId]: true })); // optimistic UI for instant feedback
    try {
      const res = await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Removed from wishlist");
    } catch {
      setRemovedIds((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
      toast.error("Could not remove item");
    } finally {
      setRemovingId(null);
    }
  }

  async function addToBag(e: React.MouseEvent, item: WishlistItem) {
    e.preventDefault();
    e.stopPropagation();
    if (addingId) return;
    setAddingId(item.productId);
    try {
      await addItem({
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        price: Number(item.price),
        imageUrl: item.imageUrl,
        variantId: null,
        variantLabel: null,
        stock: 10,
        quantity: 1,
      });
      toast.success("Added to bag");
    } catch {
      toast.error("Could not add to bag");
    } finally {
      setAddingId(null);
    }
  }

  async function moveAllToBag() {
    if (movingAll || !visibleItems.length) return;
    setMovingAll(true);
    try {
      for (const item of visibleItems) {
        await addItem({
          productId: item.productId,
          slug: item.slug,
          name: item.name,
          price: Number(item.price),
          imageUrl: item.imageUrl,
          variantId: null,
          variantLabel: null,
          stock: 10,
          quantity: 1,
        });
      }
      toast.success(`Added ${visibleItems.length} ${visibleItems.length === 1 ? "item" : "items"} to bag`);
    } catch {
      toast.error("Could not move all items to bag");
    } finally {
      setMovingAll(false);
    }
  }

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-y border-[#E5E0D8] py-3">
        <div className="flex items-center gap-5">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#141414]">
            All Items ({visibleItems.length})
          </span>
          <span className="h-3.5 w-px bg-[#E5E0D8]" aria-hidden="true" />
          <button
            type="button"
            onClick={moveAllToBag}
            disabled={movingAll}
            className="text-[11px] uppercase tracking-[0.14em] text-[#6E6A65] underline decoration-[#A68A64]/50 underline-offset-4 transition-colors hover:text-[#141414] disabled:opacity-50"
          >
            {movingAll ? "Moving..." : "Move All to Bag"}
          </button>
        </div>

        <div className="hidden items-center gap-1 lg:flex" role="group" aria-label="Grid view">
          <button
            type="button"
            onClick={() => setColumns(4)}
            aria-label="4-column grid view"
            aria-pressed={columns === 4}
            className={cn("p-1 transition-colors", columns === 4 ? "text-[#141414]" : "text-[#6E6A65]/60 hover:text-[#141414]")}
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => setColumns(2)}
            aria-label="2-column grid view"
            aria-pressed={columns === 2}
            className={cn("p-1 transition-colors", columns === 2 ? "text-[#141414]" : "text-[#6E6A65]/60 hover:text-[#141414]")}
          >
            <Columns2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div
        className={cn(
          "grid gap-x-7 gap-y-10",
          columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
        )}
      >
        {visibleItems.map((item) => {
          const isRemoving = removingId === item.productId;
          const isAdding = addingId === item.productId;
          return (
            <Link key={item.productId} href={`/products/${item.slug}`} className="group block">
              <div className="relative aspect-square overflow-hidden border border-[#E5E0D8]/80 bg-[#EFEAE2]">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    sizes={columns === 2 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 25vw"}
                  />
                ) : null}

                <button
                  type="button"
                  onClick={(e) => void removeItem(e, item.productId)}
                  disabled={isRemoving}
                  aria-label="Remove from wishlist"
                  className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center border border-[#E5E0D8]/80 bg-[#FAF8F5]/85 text-[#6E6A65] transition-colors hover:border-[#141414] hover:text-[#141414] disabled:opacity-50"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={(e) => void addToBag(e, item)}
                  disabled={isAdding}
                  className="absolute inset-x-0 bottom-0 translate-y-full border-t border-[#E5E0D8]/70 bg-[#FAF8F5]/80 px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#141414] backdrop-blur-md transition-transform duration-300 hover:text-[#A68A64] group-hover:translate-y-0 group-focus-within:translate-y-0 disabled:opacity-70"
                >
                  {isAdding ? "Adding..." : "+ Quick Add"}
                </button>
              </div>

              <div className="space-y-1.5 pt-3.5">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">Saved Piece</p>
                <h3 className="line-clamp-1 font-heading text-base leading-tight text-[#141414] sm:text-lg">
                  {item.name}
                </h3>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-sm text-[#141414]">{formatPrice(item.price)}</span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {colorDots.map((hex) => (
                      <span key={hex} className="h-2 w-2 rounded-full opacity-80" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
