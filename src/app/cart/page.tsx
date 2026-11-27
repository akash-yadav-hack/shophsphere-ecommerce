"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, isReady, updateQuantity, removeItem, subtotal, itemCount } = useCart();

  if (!isReady) {
    return <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 text-[#625F59]">Loading cart...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C3A77D]">Your Bag</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#29251F] sm:text-5xl">Shopping Cart</h1>
        <p className="mt-4 text-sm text-[#625F59] sm:text-base">{itemCount} item{itemCount !== 1 ? "s" : ""} in your cart.</p>
      </div>

      {!items.length ? (
        <div className="rounded-xl border p-10 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Button asChild className="mt-4">
            <Link href="/products">Browse products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.key}>
                <CardContent className="flex gap-4 p-4">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-md border bg-muted">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-contain p-1" sizes="112px" />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <Link href={`/products/${item.slug}`} className="font-medium hover:underline">
                        {item.name}
                      </Link>
                      {item.variantLabel ? (
                        <p className="text-sm text-muted-foreground">{item.variantLabel}</p>
                      ) : null}
                      <p className="mt-1 text-sm">{formatPrice(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded-md border">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => void updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-10 text-center text-sm">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => void updateQuantity(item.key, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => void removeItem(item.key)}
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Order summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
              <div className="border-t pt-4 flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <Button className="w-full" asChild>
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
              <p className="text-xs text-muted-foreground">Checkout will require sign-in (Step 19).</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
