"use client";

import Image from "next/image";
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
  const [noteOpen, setNoteOpen] = useState(false);
  const [giftNote, setGiftNote] = useState("");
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

  const field =
    "w-full rounded-none border-0 border-b border-[#141414]/25 bg-transparent px-0 py-2.5 text-[14px] text-[#141414] shadow-none transition-colors placeholder:text-[#141414]/35 focus-visible:border-[#A68A64] focus-visible:ring-0 autofill:shadow-[inset_0_0_0px_1000px_#F8F6F2]";
  const label = "text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]";

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] lg:gap-16">
      <div>
        <p className="mb-2 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">01. SHIPPING&nbsp;&nbsp;—&nbsp;&nbsp;02. PAYMENT</p>
        <h2 className="font-heading text-4xl font-medium text-[#141414] sm:text-5xl">Where should we deliver?</h2>
        <form id="checkout-form" onSubmit={submit} className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="fullName" className={label}>Full name</Label><Input id="fullName" name="fullName" value={form.fullName} onChange={onChange} required className={field} /></div>
          <div className="space-y-2"><Label htmlFor="phone" className={label}>Phone</Label><Input id="phone" name="phone" value={form.phone} onChange={onChange} required className={field} /></div>
          <div className="space-y-2"><Label htmlFor="postalCode" className={label}>Postal code</Label><Input id="postalCode" name="postalCode" value={form.postalCode} onChange={onChange} required className={field} /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="line1" className={label}>Address line 1</Label><Input id="line1" name="line1" value={form.line1} onChange={onChange} required className={field} /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="line2" className={label}>Address line 2 (optional)</Label><Input id="line2" name="line2" value={form.line2} onChange={onChange} className={field} /></div>
          <div className="space-y-2"><Label htmlFor="city" className={label}>City</Label><Input id="city" name="city" value={form.city} onChange={onChange} required className={field} /></div>
          <div className="space-y-2"><Label htmlFor="state" className={label}>State</Label><Input id="state" name="state" value={form.state} onChange={onChange} required className={field} /></div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="country" className={label}>Country</Label><Input id="country" name="country" value={form.country} onChange={onChange} required className={field} /></div>

          <div className="sm:col-span-2 mt-4 border border-[#E5E0D8] bg-[#FAF8F5] p-5">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">Payment method</p>
            <label className="mt-4 flex cursor-pointer items-start gap-3">
              <span className="mt-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-[#A68A64]">
                <span className="h-2 w-2 rounded-full bg-[#A68A64]" />
              </span>
              <input type="radio" name="paymentMethod" value="cod_mock" checked readOnly className="sr-only" />
              <span>
                <span className="block text-sm text-[#141414]">Cash on Delivery</span>
                <span className="mt-1 block text-sm text-[#6E6A65]">Payable upon boutique courier delivery</span>
              </span>
            </label>
          </div>
        </form>
      </div>

      <div className="h-fit border border-[#E5E0D8] bg-[#FAF8F5] p-7 lg:sticky lg:top-24">
        <p className="text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">Order Summary</p>
        <div className="mt-6 space-y-5">
          {items.map((i) => (
            <div key={i.key} className="flex gap-4">
              <div className="relative h-[60px] w-12 shrink-0 overflow-hidden bg-[#EFECE6]">
                {i.imageUrl ? <Image src={i.imageUrl} alt={i.name} fill className="object-cover" sizes="48px" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#141414]">{i.name}</p>
                <p className="mt-1 text-xs text-[#6E6A65]">Qty {i.quantity}</p>
              </div>
              <span className="text-sm text-[#141414]">{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-[#E5E0D8] pt-4">
          <button type="button" onClick={() => setNoteOpen((v) => !v)} className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] transition-colors hover:text-[#141414]">
            Add a gift note or promo code {noteOpen ? "−" : "+"}
          </button>
          {noteOpen ? (
            <Input
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Gift note or promo code"
              className="mt-3 w-full rounded-none border-0 border-b border-[#141414]/25 bg-transparent px-0 py-2.5 text-[14px] text-[#141414] shadow-none focus-visible:border-[#A68A64] focus-visible:ring-0"
            />
          ) : null}
        </div>

        <div className="mt-5 space-y-3 border-t border-[#E5E0D8] pt-5 text-sm">
          <div className="flex justify-between"><span className="text-[#6E6A65]">Subtotal</span><span className="text-[#141414]">{formatPrice(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-[#6E6A65]">Delivery</span><span className="text-[#141414]">{deliveryFee === 0 ? "Complimentary" : formatPrice(deliveryFee)}</span></div>
          <div className="flex justify-between border-t border-[#E5E0D8] pt-4 font-serif text-xl text-[#141414]"><span>Total</span><span>{formatPrice(total)}</span></div>
        </div>
        <Button type="submit" form="checkout-form" className="mt-6 w-full rounded-none bg-[#141414] py-4 text-[11px] uppercase tracking-[0.16em] text-[#F8F6F2] hover:bg-[#262626]" disabled={loading}>
          {loading ? "Placing order..." : "PLACE ORDER"}
        </Button>
      </div>
    </div>
  );
}