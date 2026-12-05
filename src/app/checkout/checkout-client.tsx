"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Lock, Truck, Wallet, Zap } from "lucide-react";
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
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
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

  function onCardNumberChange(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, "$1 ").trim();
    setCardNumber(formatted);
  }

  function onCardExpiryChange(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) {
      setCardExpiry(digits);
      return;
    }
    setCardExpiry(`${digits.slice(0, 2)} / ${digits.slice(2)}`);
  }

  function onCardCvcChange(value: string) {
    setCardCvc(value.replace(/\D/g, "").slice(0, 4));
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
    "w-full rounded-none border-0 border-b border-[#141414]/25 bg-transparent px-0 py-1.5 text-[13px] text-[#141414] shadow-none transition-colors placeholder:text-[#141414]/35 focus:border-[#A68A64] focus-visible:border-[#A68A64] focus-visible:ring-0 autofill:shadow-[inset_0_0_0px_1000px_#F8F6F2]";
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
            <div className="space-y-1.5"><Label htmlFor="fullName" className={label}>Full name</Label><Input id="fullName" name="fullName" value={form.fullName} onChange={onChange} required placeholder="Akash Kumar" className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="phone" className={label}>Phone</Label><Input id="phone" name="phone" value={form.phone} onChange={onChange} required placeholder="+91 98765 43210" className={field} /></div>
          </div>

          <div className="space-y-1.5"><Label htmlFor="line1" className={label}>Address line 1</Label><Input id="line1" name="line1" value={form.line1} onChange={onChange} required placeholder="Apartment, street address" className={field} /></div>
          <div className="space-y-1.5"><Label htmlFor="line2" className={label}>Address line 2 (optional)</Label><Input id="line2" name="line2" value={form.line2} onChange={onChange} placeholder="Landmark, suite (optional)" className={field} /></div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1.5"><Label htmlFor="city" className={label}>City</Label><Input id="city" name="city" value={form.city} onChange={onChange} required placeholder="Mumbai" className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="state" className={label}>State</Label><Input id="state" name="state" value={form.state} onChange={onChange} required placeholder="Maharashtra" className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="postalCode" className={label}>Postal code</Label><Input id="postalCode" name="postalCode" value={form.postalCode} onChange={onChange} required placeholder="400001" className={field} /></div>
            <div className="space-y-1.5"><Label htmlFor="country" className={label}>Country</Label><Input id="country" name="country" value={form.country} onChange={onChange} required placeholder="India" className={field} /></div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[#141414]/60">Delivery Method</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {([
                {
                  id: "standard" as const,
                  title: "Standard Delivery",
                  estimate: "Estimated 3–5 business days",
                  price: subtotal >= 2000 ? "COMPLIMENTARY" : formatPrice(99),
                  complimentary: subtotal >= 2000,
                  Icon: Truck,
                },
                {
                  id: "express" as const,
                  title: "Express Courier",
                  estimate: "Next-day priority dispatch",
                  price: formatPrice(199),
                  complimentary: false,
                  Icon: Zap,
                },
              ]).map(({ id, title, estimate, price, complimentary, Icon }) => {
                const selected = deliveryMethod === id;
                return (
                  <label
                    key={id}
                    className={`relative flex cursor-pointer gap-3 border p-4 transition-colors ${
                      selected ? "border-[1.5px] border-[#1C1B19] bg-[#F4F1EC]" : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#1C1B19]/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      checked={selected}
                      onChange={() => setDeliveryMethod(id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selected ? "border-[#A68A64]" : "border-[#141414]/30"
                      }`}
                    >
                      {selected ? <span className="h-2 w-2 rounded-full bg-[#A68A64]" /> : null}
                    </span>
                    <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#1C1B19]" strokeWidth={1.25} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="whitespace-nowrap text-[13px] font-medium text-[#1C1B19]">{title}</p>
                        <p className={`shrink-0 text-[11px] uppercase tracking-[0.08em] ${complimentary ? "text-[#A68A64]" : "font-medium text-[#1C1B19]"}`}>
                          {price}
                        </p>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#6E6A65]">{estimate}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[#141414]/60">Payment Method</p>
            <div className="space-y-3">
              <label
                className={`block cursor-pointer border p-4 transition-colors sm:p-5 ${
                  paymentMethod === "cod_mock" ? "border-[1.5px] border-[#1C1B19] bg-[#F4F1EC]" : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#1C1B19]/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input type="radio" name="paymentMethod" checked={paymentMethod === "cod_mock"} onChange={() => setPaymentMethod("cod_mock")} className="sr-only" />
                  <span aria-hidden="true" className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${paymentMethod === "cod_mock" ? "border-[#A68A64]" : "border-[#141414]/30"}`}>
                    {paymentMethod === "cod_mock" ? <span className="h-2 w-2 rounded-full bg-[#A68A64]" /> : null}
                  </span>
                  <Wallet className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#1C1B19]" strokeWidth={1.25} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[13px] font-medium text-[#1C1B19]">Cash on Delivery</p>
                      <span className="shrink-0 border border-[#A68A64]/40 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#A68A64]">No Extra Fee</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#6E6A65]">Payable upon boutique courier delivery</p>
                  </div>
                </div>
              </label>

              <div
                className={`border transition-colors ${
                  paymentMethod === "mock_card" ? "border-[1.5px] border-[#1C1B19] bg-[#F4F1EC]" : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#1C1B19]/40"
                }`}
              >
                <label className="block cursor-pointer p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <input type="radio" name="paymentMethod" checked={paymentMethod === "mock_card"} onChange={() => setPaymentMethod("mock_card")} className="sr-only" />
                    <span aria-hidden="true" className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${paymentMethod === "mock_card" ? "border-[#A68A64]" : "border-[#141414]/30"}`}>
                      {paymentMethod === "mock_card" ? <span className="h-2 w-2 rounded-full bg-[#A68A64]" /> : null}
                    </span>
                    <CreditCard className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#1C1B19]" strokeWidth={1.25} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13px] font-medium text-[#1C1B19]">Credit / Debit Card</p>
                          <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.08em] text-[#6E6A65]">
                            <span className="border border-[#D9D3CA] px-1.5 py-0.5">Visa</span>
                            <span className="border border-[#D9D3CA] px-1.5 py-0.5">Mastercard</span>
                            <span className="border border-[#D9D3CA] px-1.5 py-0.5">RuPay</span>
                          </div>
                        </div>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#6E6A65]">Instant encrypted checkout</p>
                    </div>
                  </div>
                </label>
                {paymentMethod === "mock_card" ? (
                  <div className="border-t border-[#E5E0D8] px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_120px_100px]">
                      <div className="space-y-1">
                        <p className="text-[9px] uppercase tracking-[0.12em] text-[#6E6A65]">Card Number</p>
                        <Input
                          value={cardNumber}
                          onChange={(e) => onCardNumberChange(e.target.value)}
                          inputMode="numeric"
                          autoComplete="cc-number"
                          placeholder="4242 4242 4242 4242"
                          maxLength={19}
                          className="h-9 rounded-none border-[#D9D3CA] bg-[#FAF8F5] px-3 text-[12px] text-[#1C1B19] shadow-none focus-visible:ring-0"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] uppercase tracking-[0.12em] text-[#6E6A65]">Expiry</p>
                        <Input
                          value={cardExpiry}
                          onChange={(e) => onCardExpiryChange(e.target.value)}
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          placeholder="MM / YY"
                          maxLength={7}
                          className="h-9 rounded-none border-[#D9D3CA] bg-[#FAF8F5] px-3 text-[12px] text-[#1C1B19] shadow-none focus-visible:ring-0"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] uppercase tracking-[0.12em] text-[#6E6A65]">CVC</p>
                        <Input
                          value={cardCvc}
                          onChange={(e) => onCardCvcChange(e.target.value)}
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          placeholder="123"
                          maxLength={4}
                          className="h-9 rounded-none border-[#D9D3CA] bg-[#FAF8F5] px-3 text-[12px] text-[#1C1B19] shadow-none focus-visible:ring-0"
                        />
                      </div>
                    </div>
                    <p className="mt-3 text-[10px] uppercase tracking-[0.1em] text-[#A68A64]">Secure card payment</p>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.1em] text-[#6E6A65]">
              <Lock className="h-3.5 w-3.5 text-[#A68A64]" strokeWidth={1.5} />
              <span>256-bit SSL Encrypted Checkout · Complimentary Returns</span>
            </div>
          </div>

        </form>
      </div>

      <div className="sticky top-8 h-fit border border-[#E5E0D8] bg-[#FAF8F5] p-5">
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
          <div className="mt-2.5 border-t border-[#E5E0D8] pt-2.5"><div className="flex items-baseline justify-between"><span className="font-serif text-lg text-[#141414]">Total</span><span className="font-serif text-xl text-[#141414]">{formatPrice(total)}</span></div><p className="mt-1 text-right text-[10px] uppercase tracking-[0.08em] text-[#6E6A65]">(Incl. all taxes)</p></div>
        </div>
        <Button type="submit" form="checkout-form" className="mt-4 w-full rounded-none bg-[#141414] py-3 text-[11px] uppercase tracking-[0.16em] text-[#F8F6F2] transition-colors hover:bg-[#262626]" disabled={loading}>
          {loading ? "Placing order..." : "PLACE ORDER"}
        </Button>
      </div>
    </div>
  );
}