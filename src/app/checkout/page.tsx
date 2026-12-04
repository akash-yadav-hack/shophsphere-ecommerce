import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BrandMark } from "@/components/layout/brand";
import { auth } from "@/lib/auth";
import { getAddressesForUser } from "@/lib/addresses";
import { CheckoutClient } from "./checkout-client";

async function CheckoutGate() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/checkout");
  const addresses = await getAddressesForUser(session.user.id);
  return (
    <CheckoutClient
      savedAddresses={addresses.map((a) => ({
        id: a.id,
        fullName: a.fullName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2,
        city: a.city,
        state: a.state,
        postalCode: a.postalCode,
        country: a.country,
        isDefault: a.isDefault,
      }))}
    />
  );
}

export default function CheckoutPage() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#E5E0D8] bg-[#F8F6F2]/95 backdrop-blur-sm">
        <div className="relative mx-auto flex h-14 max-w-6xl items-center justify-center px-6">
          <Link href="/cart" className="absolute left-6 text-[10px] uppercase tracking-[0.14em] text-[#6E6A65] transition-colors hover:text-[#141414]">
            ← Back to Bag
          </Link>
          <BrandMark variant="horizontal" />
          <div className="absolute right-6 flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#6E6A65]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className="h-[14px] w-[14px]" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="1.25" />
              <path d="M8 11V8a4 4 0 1 1 8 0v3" />
            </svg>
            <span>SECURE CHECKOUT</span>
          </div>
        </div>
      </header>
      <div data-checkout className="mx-auto max-w-6xl px-6 py-6">
        <h1 className="sr-only">Checkout</h1>
        <Suspense fallback={<div className="h-64 animate-pulse bg-[#E5E0D8]/50" />}>
          <CheckoutGate />
        </Suspense>
      </div>
    </>
  );
}
