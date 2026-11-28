import { Lock } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { BrandMark } from "@/components/layout/brand";
import { auth } from "@/lib/auth";
import { CheckoutClient } from "./checkout-client";

async function CheckoutGate() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/sign-in?next=/checkout");
  return <CheckoutClient />;
}

export default function CheckoutPage() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#E5E0D8] bg-[#F8F6F2]/95 backdrop-blur-sm">
        <div className="relative mx-auto flex h-[72px] max-w-[1600px] items-center justify-center px-6 lg:px-10">
          <BrandMark variant="horizontal" />
          <div className="absolute right-6 flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] lg:right-10">
            <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Secure Checkout</span>
          </div>
        </div>
      </header>
      <div data-checkout className="mx-auto max-w-[1600px] px-6 py-10 lg:px-10 lg:py-14">
        <h1 className="sr-only">Checkout</h1>
        <Suspense fallback={<div className="h-64 animate-pulse bg-[#E5E0D8]/50" />}>
          <CheckoutGate />
        </Suspense>
      </div>
    </>
  );
}
