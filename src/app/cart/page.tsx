"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, isReady, updateQuantity, removeItem, subtotal, itemCount } = useCart();
  const [pendingKeys, setPendingKeys] = useState<Record<string, true>>({});

  async function handleRemove(key: string) {
    if (pendingKeys[key]) return;
    setPendingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      await removeItem(key);
    } catch {
      toast.error("Could not remove item");
    } finally {
      setPendingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function handleQuantity(key: string, quantity: number) {
    if (pendingKeys[key]) return;
    setPendingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      await updateQuantity(key, quantity);
    } catch {
      toast.error("Could not update quantity");
    } finally {
      setPendingKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  if (!isReady) {
    return <div className="mx-auto max-w-5xl px-6 py-6 text-sm text-[#6E6A65]">Loading cart...</div>;
  }

  const freeShippingThreshold = 2000;
  const shippingProgress = Math.min((subtotal / freeShippingThreshold) * 100, 100);
  const remainingForFreeShipping = Math.max(freeShippingThreshold - subtotal, 0);
  const countLabel = String(itemCount).padStart(2, "0");

  return (
    <div className="mx-auto max-w-5xl px-6 py-6">
      {!items.length ? (
        <div className="border border-[#E5E0D8] bg-[#FAF8F5] p-10 text-center">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#141414]">Your bag is empty</p>
          <Button asChild className="mt-6 rounded-none bg-[#141414] px-6 text-[#F8F6F2] hover:bg-[#262626]">
            <Link href="/products">Continue shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="border border-[#E5E0D8] bg-[#F8F6F2]">
            <div className="flex h-[52px] items-center justify-between border-b border-[#E5E0D8] px-5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#141414]">YOUR BAG ({countLabel})</p>
              <Link href="/products" aria-label="Continue shopping" className="text-[#141414]/60 transition-colors hover:text-[#141414]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </Link>
            </div>

            <div className="border-b border-[#E5E0D8] bg-[#FAF8F5] px-5 py-2.5">
              <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#A68A64]">
                {remainingForFreeShipping > 0 ? `${formatPrice(remainingForFreeShipping)} FROM COMPLIMENTARY EXPRESS SHIPPING` : "COMPLIMENTARY EXPRESS SHIPPING UNLOCKED"}
              </p>
              <div className="mt-2 h-[2px] bg-[#E5E0D8]">
                <div className="h-[2px] bg-[#A68A64] transition-all" style={{ width: `${shippingProgress}%` }} />
              </div>
            </div>

            <div className="flex-1 divide-y divide-[#E5E0D8] overflow-y-auto px-5">
              {items.map((item) => {
                const isPending = Boolean(pendingKeys[item.key]);
                return (
                  <div key={item.key} className="flex items-start gap-3.5 py-3.5">
                    <div className="relative h-14 w-11 shrink-0 overflow-hidden bg-[#EFECE6]">
                      {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="44px" /> : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link href={`/products/${item.slug}`} className="block truncate font-serif text-[15px] leading-snug text-[#141414] hover:text-[#A68A64]">
                            {item.name}
                          </Link>
                          {item.variantLabel ? <p className="mt-0.5 text-[11px] text-[#141414]/60">{item.variantLabel}</p> : null}
                        </div>
                        <span className="shrink-0 text-[13px] font-medium text-[#141414]">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex h-6 items-center border border-[#E5E0D8] text-[11px] text-[#141414]">
                          <button type="button" className="px-2 text-[#141414]/70 hover:text-[#141414] disabled:opacity-40" onClick={() => void handleQuantity(item.key, item.quantity - 1)} disabled={isPending} aria-label="Decrease quantity">-</button>
                          <span className="min-w-6 px-1 text-center">{item.quantity}</span>
                          <button type="button" className="px-2 text-[#141414]/70 hover:text-[#141414] disabled:opacity-40" onClick={() => void handleQuantity(item.key, item.quantity + 1)} disabled={isPending || item.quantity >= item.stock} aria-label="Increase quantity">+</button>
                        </div>
                        <button onClick={() => void handleRemove(item.key)} disabled={isPending} aria-label="Remove item" className="text-[10px] uppercase tracking-[0.08em] text-[#141414]/50 transition-colors hover:text-[#141414] disabled:opacity-40">
                          {isPending ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="h-fit border border-[#E5E0D8] bg-[#FAF8F5] p-5 lg:sticky lg:top-20">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[11px] text-[#141414]/75">
                <input type="checkbox" className="h-3.5 w-3.5 accent-[#A68A64]" />
                <span>Complimentary boutique gift packaging</span>
              </label>
              <div className="flex items-baseline justify-between border-t border-[#E5E0D8] pt-3">
                <span className="text-[12px] uppercase tracking-[0.1em] text-[#6E6A65]">Subtotal</span>
                <span className="font-serif text-lg text-[#141414]">{formatPrice(subtotal)}</span>
              </div>
              <Button className="w-full rounded-none bg-[#141414] py-3 text-[11px] uppercase tracking-[0.16em] text-[#F8F6F2] transition-colors hover:bg-[#262626]" asChild>
                <Link href="/checkout">PROCEED TO CHECKOUT</Link>
              </Button>
              <div className="text-center">
                <Link href="/products" className="text-[10px] uppercase tracking-[0.14em] text-[#141414]/60 underline underline-offset-4 transition-colors hover:text-[#141414]">
                  CONTINUE SHOPPING
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
