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

type SavedAddress = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export function CheckoutClient({ savedAddresses = [] }: { savedAddresses?: SavedAddress[] }) {
  const router = useRouter();
  const { items, isReady, subtotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"cod_mock" | "mock_card">("cod_mock");
  const defaultAddress = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">(defaultAddress ? defaultAddress.id : "new");
  const [form, setForm] = useState({
    fullName: defaultAddress?.fullName ?? "",
    phone: defaultAddress?.phone ?? "",
    line1: defaultAddress?.line1 ?? "",
    line2: defaultAddress?.line2 ?? "",
    city: defaultAddress?.city ?? "",
    state: defaultAddress?.state ?? "",
    postalCode: defaultAddress?.postalCode ?? "",
    country: defaultAddress?.country ?? "India",
  });

  function applyAddress(address: SavedAddress) {
    setSelectedAddressId(address.id);
    setForm({
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 ?? "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    });
  }

  const discount =
    couponCode === "SPHERE10" ? Math.round(subtotal * 0.1) :
    couponCode === "LUXE500" ? 500 :
    0;
  const deliveryFee = deliveryMethod === "express" ? 199 : subtotal >= 2000 ? 0 : subtotal > 0 ? 99 : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponCode("");
      setCouponError(null);
      return;
    }
    if (code === "SPHERE10" || code === "LUXE500") {
      setCouponCode(code);
      setCouponError(null);
      toast.success("Coupon applied");
    } else {
      setCouponCode("");
      setCouponError("Invalid coupon code");
    }
  }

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
      const res = await fetch("/api/orders/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, paymentMethod, deliveryMethod, couponCode: couponCode || undefined }),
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
    "w-full rounded-none border-0 border-b border-[#141414]/25 bg-transparent px-0 py-1.5 text-[13px] text-[#141414] shadow-none transition-colors placeholder:text-[#141414]/35 focus-visible:border-[#A68A64] focus-visible:ring-0 autofill:shadow-[inset_0_0_0px_1000px_#F8F6F2]";
  const label = "text-[10px] uppercase tracking-[0.12em] text-[#6E6A65]";

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.55fr_1fr]">
      <div>
        <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">01. SHIPPING&nbsp;&nbsp;—&nbsp;&nbsp;02. PAYMENT</p>
        <h2 className="mb-5 font-serif text-[26px] leading-tight text-[#141414]">Where should we deliver?</h2>
        <form id="checkout-form" onSubmit={submit} className="space-y-4">
          {savedAddresses.length > 0 ? (
            <div className="mb-2 space-y-2 border border-[#E5E0D8] bg-[#FAF8F5] p-3.5">
              <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#141414]/60">Saved addresses</p>
              <div className="space-y-2">
                {savedAddresses.map((a) => (
                  <label key={a.id} className="flex cursor-pointer items-start gap-3 text-[13px] text-[#141414]">
                    <input type="radio" name="savedAddress" checked={selectedAddressId === a.id} onChange={() => applyAddress(a)} className="mt-1 accent-[#A68A64]" />
                    <span>
                      <span className="block">{a.fullName}{a.isDefault ? <span className="ml-2 text-[10px] uppercase tracking-[0.12em] text-[#A68A64]">Default</span> : null}</span>
                      <span className="block text-[#6E6A65]">{a.line1}, {a.city} {a.postalCode}</span>
                    </span>
                  </label>
                ))}
                <label className="flex cursor-pointer items-center gap-3 text-[13px] text-[#141414]">
                  <input type="radio" name="savedAddress" checked={selectedAddressId === "new"} onChange={() => setSelectedAddressId("new")} className="accent-[#A68A64]" />
                  <span>Use a new address</span>
                </label>
              </div>
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="fullName" className={label}>Full name</Label><Input id="fullName" name="fullName" value={form.fullName} onChange={onChange} required className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="phone" className={label}>Phone</Label><Input id="phone" name="phone" value={form.phone} onChange={onChange} required className={field} /></div>
          </div>

          <div className="space-y-1.5"><Label htmlFor="line1" className={label}>Address line 1</Label><Input id="line1" name="line1" value={form.line1} onChange={onChange} required className={field} /></div>
          <div className="space-y-1.5"><Label htmlFor="line2" className={label}>Address line 2 (optional)</Label><Input id="line2" name="line2" value={form.line2} onChange={onChange} className={field} /></div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1.5"><Label htmlFor="city" className={label}>City</Label><Input id="city" name="city" value={form.city} onChange={onChange} required className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="state" className={label}>State</Label><Input id="state" name="state" value={form.state} onChange={onChange} required className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="postalCode" className={label}>Postal code</Label><Input id="postalCode" name="postalCode" value={form.postalCode} onChange={onChange} required className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="country" className={label}>Country</Label><Input id="country" name="country" value={form.country} onChange={onChange} required className={field} /></div>
          </div>

          <div className="mt-5 border border-[#E5E0D8] bg-[#FAF8F5] p-3.5 space-y-3">
            <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#141414]/60">Delivery method</p>
            <label className="flex cursor-pointer items-center gap-3 text-[13px] text-[#141414]">
              <input type="radio" name="deliveryMethod" checked={deliveryMethod === "standard"} onChange={() => setDeliveryMethod("standard")} className="accent-[#A68A64]" />
              <span>Standard — {subtotal >= 2000 ? "Complimentary" : formatPrice(99)}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3 text-[13px] text-[#141414]">
              <input type="radio" name="deliveryMethod" checked={deliveryMethod === "express"} onChange={() => setDeliveryMethod("express")} className="accent-[#A68A64]" />
              <span>Express — {formatPrice(199)}</span>
            </label>
          </div>

          <div className="mt-4 border border-[#E5E0D8] bg-[#FAF8F5] p-3.5 space-y-3">
            <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#141414]/60">Payment method</p>
            <label className="flex cursor-pointer items-center gap-3 text-[13px] text-[#141414]">
              <input type="radio" name="paymentMethod" checked={paymentMethod === "cod_mock"} onChange={() => setPaymentMethod("cod_mock")} className="accent-[#A68A64]" />
              <span>Cash on Delivery — Payable upon boutique courier delivery</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3 text-[13px] text-[#141414]">
              <input type="radio" name="paymentMethod" checked={paymentMethod === "mock_card"} onChange={() => setPaymentMethod("mock_card")} className="accent-[#A68A64]" />
              <span>Mock Card — No real payment collected</span>
            </label>
          </div>
        </form>
      </div>

      <div className="sticky top-20 h-fit border border-[#E5E0D8] bg-[#FAF8F5] p-5">
        <p className="mb-3.5 text-[10px] uppercase tracking-[0.14em] text-[#141414]/70">Order Summary</p>
        <div className="space-y-2.5">
          {items.map((i) => (
            <div key={i.key} className="flex items-start gap-3">
              <div className="relative h-11 w-9 shrink-0 overflow-hidden bg-[#EFECE6]">
                {i.imageUrl ? <Image src={i.imageUrl} alt={i.name} fill className="object-cover" sizes="36px" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-[14px] leading-snug text-[#141414]">{i.name}</p>
                <p className="text-[11px] text-[#141414]/60">Qty {i.quantity}</p>
              </div>
              <span className="text-[12px] text-[#141414]">{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="my-3 border-y border-[#E5E0D8] py-2.5">
          <button type="button" onClick={() => setNoteOpen((v) => !v)} className="text-[10px] uppercase tracking-[0.12em] text-[#6E6A65] transition-colors hover:text-[#141414]">
            ADD A GIFT NOTE OR PROMO CODE {noteOpen ? "−" : "+"}
          </button>
          {noteOpen ? (
            <div className="mt-2 space-y-2">
              <div className="flex gap-2">
                <Input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (SPHERE10 / LUXE500)"
                  className="w-full rounded-none border-0 border-b border-[#141414]/25 bg-transparent px-0 py-1.5 text-[13px] text-[#141414] shadow-none focus-visible:border-[#A68A64] focus-visible:ring-0"
                />
                <Button type="button" variant="outline" className="rounded-none border-[#E5E0D8] px-3 text-[10px] uppercase tracking-[0.12em]" onClick={applyCoupon}>Apply</Button>
              </div>
              {couponError ? <p className="text-[11px] text-red-700">{couponError}</p> : null}
              {couponCode ? <p className="text-[11px] text-[#A68A64]">Applied: {couponCode}</p> : null}
              <Input
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Gift note (optional)"
                className="w-full rounded-none border-0 border-b border-[#141414]/25 bg-transparent px-0 py-1.5 text-[13px] text-[#141414] shadow-none focus-visible:border-[#A68A64] focus-visible:ring-0"
              />
            </div>
          ) : null}
        </div>

        <div className="space-y-1.5 text-[12px]">
          <div className="flex justify-between"><span className="text-[#6E6A65]">Subtotal</span><span className="text-[#141414]">{formatPrice(subtotal)}</span></div>
          {discount > 0 ? <div className="flex justify-between"><span className="text-[#6E6A65]">Discount ({couponCode})</span><span className="text-[#A68A64]">-{formatPrice(discount)}</span></div> : null}
          <div className="flex justify-between"><span className="text-[#6E6A65]">Delivery ({deliveryMethod})</span><span className={deliveryFee === 0 ? "text-[#A68A64]" : "text-[#141414]"}>{deliveryFee === 0 ? "Complimentary" : formatPrice(deliveryFee)}</span></div>
          <div className="mt-2.5 flex items-baseline justify-between border-t border-[#E5E0D8] pt-2.5"><span className="font-serif text-lg text-[#141414]">Total</span><span className="font-serif text-xl text-[#141414]">{formatPrice(total)}</span></div>
        </div>
        <Button type="submit" form="checkout-form" className="mt-4 w-full rounded-none bg-[#141414] py-3 text-[11px] uppercase tracking-[0.16em] text-[#F8F6F2] transition-colors hover:bg-[#262626]" disabled={loading}>
          {loading ? "Placing order..." : "PLACE ORDER"}
        </Button>
      </div>
    </div>
  );
}