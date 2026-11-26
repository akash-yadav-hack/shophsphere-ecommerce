"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/format";

export function CheckoutClient() {
  const router = useRouter();
  const { items, isReady, subtotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  const deliveryFee = subtotal >= 2000 ? 0 : subtotal > 0 ? 99 : 0;
  const total = subtotal + deliveryFee;

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!items.length) {
      toast.error("Your cart is empty");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, paymentMethod: "cod_mock" }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error ?? "Could not place order");
        return;
      }
      await clearCart().catch(() => undefined);
      toast.success("Order placed");
      router.push(`/order-success/${data.orderId}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (!isReady) return <div className="h-64 animate-pulse rounded-xl bg-muted" />;

  if (!items.length) {
    return <div className="rounded-xl border p-8 text-center text-muted-foreground">Your cart is empty.</div>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <Card>
        <CardHeader><CardTitle>Shipping details</CardTitle></CardHeader>
        <CardContent>
          <form id="checkout-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" value={form.fullName} onChange={onChange} required /></div>
            <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" value={form.phone} onChange={onChange} required /></div>
            <div className="space-y-2"><Label htmlFor="postalCode">Postal code</Label><Input id="postalCode" name="postalCode" value={form.postalCode} onChange={onChange} required /></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="line1">Address line 1</Label><Input id="line1" name="line1" value={form.line1} onChange={onChange} required /></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="line2">Address line 2 (optional)</Label><Input id="line2" name="line2" value={form.line2} onChange={onChange} /></div>
            <div className="space-y-2"><Label htmlFor="city">City</Label><Input id="city" name="city" value={form.city} onChange={onChange} required /></div>
            <div className="space-y-2"><Label htmlFor="state">State</Label><Input id="state" name="state" value={form.state} onChange={onChange} required /></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="country">Country</Label><Input id="country" name="country" value={form.country} onChange={onChange} required /></div>
            <div className="sm:col-span-2 rounded-md border p-3 text-sm">
              <p className="font-medium">Payment method</p>
              <p className="text-muted-foreground">Cash on Delivery (Mock) - no real payment collected.</p>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader><CardTitle>Order summary</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm">
            {items.map((i) => (
              <div key={i.key} className="flex justify-between gap-3">
                <span className="text-muted-foreground">{i.name} x{i.quantity}</span>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</span></div>
            <div className="flex justify-between font-semibold text-base"><span>Total</span><span>{formatPrice(total)}</span></div>
          </div>
          <Button type="submit" form="checkout-form" className="w-full" disabled={loading}>
            {loading ? "Placing order..." : "Place Order (COD)"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
