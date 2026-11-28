"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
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

  if (!isReady) return <div className="h-64 animate-pulse bg-[#E5E0D8]/50" />;

  if (!items.length) {
    return <div className="border border-[#E5E0D8] p-10 text-center text-sm text-[#6E6A65]">Your cart is empty.</div>;
  }

  const field = "h-11 border-[#E5E0D8] bg-transparent text-[#141414] placeholder:text-[#141414]/35 focus-visible:border-[#A68A64] focus-visible:ring-[#A68A64]/20";
  const label = "text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="border border-[#E5E0D8] bg-white p-6 sm:p-8">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Shipping Details</p>
        <h2 className="mt-3 font-heading text-3xl font-medium text-[#141414]">Where should we deliver?</h2>
        <form id="checkout-form" onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="fullName" className={label}>Full name</Label><Input id="fullName" name="fullName" value={form.fullName} onChange={onChange} required className={field} /></div>
          <div className="space-y-2"><Label htmlFor="phone" className={label}>Phone</Label><Input id="phone" name="phone" value={form.phone} onChange={onChange} required className={field} /></div>
          <div className="space-y-2"><Label htmlFor="postalCode" className={label}>Postal code</Label><Input id="postalCode" name="postalCode" value={form.postalCode} onChange={onChange} required className={field} /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="line1" className={label}>Address line 1</Label><Input id="line1" name="line1" value={form.line1} onChange={onChange} required className={field} /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="line2" className={label}>Address line 2 (optional)</Label><Input id="line2" name="line2" value={form.line2} onChange={onChange} className={field} /></div>
          <div className="space-y-2"><Label htmlFor="city" className={label}>City</Label><Input id="city" name="city" value={form.city} onChange={onChange} required className={field} /></div>
          <div className="space-y-2"><Label htmlFor="state" className={label}>State</Label><Input id="state" name="state" value={form.state} onChange={onChange} required className={field} /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="country" className={label}>Country</Label><Input id="country" name="country" value={form.country} onChange={onChange} required className={field} /></div>
          <div className="sm:col-span-2 border border-[#E5E0D8] bg-[#F8F6F2] p-4 text-sm">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#141414]">Payment method</p>
            <p className="mt-2 text-[#6E6A65]">Cash on Delivery (Mock) � no real payment collected.</p>
          </div>
        </form>
      </div>

      <div className="h-fit border border-[#E5E0D8] bg-[#F8F6F2] p-6 lg:sticky lg:top-28">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Order Summary</p>
        <div className="mt-6 space-y-3 text-sm">
          {items.map((i) => (
            <div key={i.key} className="flex justify-between gap-3">
              <span className="text-[#6E6A65]">{i.name} � {i.quantity}</span>
              <span className="text-[#141414]">{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-3 border-t border-[#E5E0D8] pt-5 text-sm">
          <div className="flex justify-between"><span className="text-[#6E6A65]">Subtotal</span><span className="text-[#141414]">{formatPrice(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-[#6E6A65]">Delivery</span><span className="text-[#141414]">{deliveryFee === 0 ? "Complimentary" : formatPrice(deliveryFee)}</span></div>
          <div className="flex justify-between border-t border-[#E5E0D8] pt-4 text-base font-medium text-[#141414]"><span>Total</span><span>{formatPrice(total)}</span></div>
        </div>
        <Button type="submit" form="checkout-form" className="mt-6 w-full bg-[#141414] text-white hover:bg-[#141414]/90" disabled={loading}>
          {loading ? "Placing order..." : "Place Order (COD)"}
        </Button>
      </div>
    </div>
  );
}