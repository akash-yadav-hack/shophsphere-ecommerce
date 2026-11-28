"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, isReady, updateQuantity, removeItem, subtotal, itemCount } = useCart();

  if (!isReady) {
    return <div className="mx-auto max-w-[1600px] px-6 py-14 text-sm text-[#6E6A65] lg:px-10">Loading cart...</div>;
  }

  const freeShippingThreshold = 2000;
  const shippingProgress = Math.min((subtotal / freeShippingThreshold) * 100, 100);
  const remainingForFreeShipping = Math.max(freeShippingThreshold - subtotal, 0);

  return (
    <div className="mx-auto max-w-[1600px] px-6 py-14 lg:px-10 lg:py-20">
      <div className="mb-10 border-b border-[#E5E0D8] pb-10">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Your Bag</p>
        <h1 className="mt-4 font-heading text-5xl font-medium tracking-tight text-[#141414] sm:text-6xl">Shopping Cart</h1>
        <p className="mt-4 text-sm text-[#6E6A65]">{itemCount} item{itemCount !== 1 ? "s" : ""} in your cart.</p>
      </div>

      {!items.length ? (
        <div className="border border-[#E5E0D8] p-12 text-center">
          <p className="text-sm text-[#6E6A65]">Your cart is empty.</p>
          <Button asChild className="mt-6 bg-[#141414] text-white hover:bg-[#141414]/90">
            <Link href="/products">Continue shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="mb-8 border border-[#E5E0D8] bg-[#F8F6F2] p-5">
              <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">
                <span>{remainingForFreeShipping > 0 ? `${formatPrice(remainingForFreeShipping)} from complimentary shipping` : "Complimentary shipping unlocked"}</span>
                <span>{Math.round(shippingProgress)}%</span>
              </div>
              <div className="h-px bg-[#E5E0D8]"><div className="h-px bg-[#A68A64] transition-all" style={{ width: `${shippingProgress}%` }} /></div>
            </div>
            <div className="divide-y divide-[#E5E0D8] border-y border-[#E5E0D8]">
              {items.map((item) => (
                <div key={item.key} className="flex gap-5 py-6">
                  <div className="relative h-32 w-24 shrink-0 overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="96px" />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <Link href={`/products/${item.slug}`} className="font-heading text-2xl text-[#141414] hover:opacity-70">
                        {item.name}
                      </Link>
                      {item.variantLabel ? (
                        <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">{item.variantLabel}</p>
                      ) : null}
                      <p className="mt-3 text-sm text-[#141414]">{formatPrice(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:justify-between">
                      <div className="flex items-center border border-[#E5E0D8]">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-[#141414] hover:bg-transparent hover:text-[#A68A64]" onClick={() => void updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease quantity">
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <span className="w-10 text-center text-sm text-[#141414]">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-[#141414] hover:bg-transparent hover:text-[#A68A64]" onClick={() => void updateQuantity(item.key, item.quantity + 1)} disabled={item.quantity >= item.stock} aria-label="Increase quantity">
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <button onClick={() => void removeItem(item.key)} aria-label="Remove item" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="h-fit border border-[#E5E0D8] bg-[#F8F6F2] p-6 lg:sticky lg:top-28">
            <div className="mb-6">
              <h2 className="font-heading text-3xl font-medium text-[#141414]">Order summary</h2>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-[#6E6A65]">Subtotal</span>
                <span className="text-[#141414]">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#6E6A65]">Shipping</span>
                <span className="text-[#141414]">Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t border-[#E5E0D8] pt-4 text-sm font-medium text-[#141414]">
                <span>Total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <Button className="w-full bg-[#141414] text-white hover:bg-[#141414]/90" asChild>
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Secure checkout. Sign in required.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}