"use client";

import Link from "next/link";
import { Heart, Menu, ShoppingBag, User } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";

import { BrandMark } from "@/components/layout/brand";
import { useCart } from "@/components/cart/cart-store";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/products", label: "The Collection" },
  { href: "/categories", label: "Categories" },
  { href: "/products?category=men", label: "Men" },
  { href: "/products?category=women", label: "Women" },
];

function NavLink({ href, label, mobile = false }: { href: string; label: string; mobile?: boolean }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || (href !== "/products" && pathname.startsWith(href));
  return (
    <Link
      href={href}
      className={cn(
        "text-[11px] uppercase tracking-[0.12em] transition-colors duration-200",
        mobile
          ? "px-3 py-3 border-b border-[#E5E0D8] hover:text-[#A68A64]"
          : "relative py-2 text-[#6E6A65] hover:text-[#141414]",
        active && (mobile ? "text-[#141414]" : "text-[#141414]"),
      )}
    >
      {label}
      {!mobile && active ? <span className="absolute inset-x-0 -bottom-[23px] h-px bg-[#141414]" /> : null}
    </Link>
  );
}

function NavLinks({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav className={cn(mobile ? "mt-8 flex flex-col" : "hidden items-center gap-7 md:flex")}>
      {navItems.map((item) => (
        <NavLink key={item.href + item.label} {...item} mobile={mobile} />
      ))}
      {mobile ? (
        <>
          <NavLink href="/wishlist" label="Wishlist" mobile />
          <NavLink href="/cart" label="Cart" mobile />
        </>
      ) : null}
    </nav>
  );
}

export function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { itemCount, isReady } = useCart();

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header data-site-header className="sticky top-0 z-50 border-b border-[#E5E0D8] bg-[#F8F6F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-4 px-6 lg:px-10">
        <div className="flex items-center gap-3 md:gap-10">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-[#141414] hover:bg-transparent" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] border-[#E5E0D8] bg-[#F8F6F2] px-5">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <div className="pt-2"><BrandMark /></div>
              <Suspense fallback={<div className="mt-8 h-40 animate-pulse bg-[#E5E0D8]/40" />}>
                <NavLinks mobile />
              </Suspense>
            </SheetContent>
          </Sheet>

          <BrandMark />
          <Suspense fallback={<div className="hidden h-8 w-56 animate-pulse bg-[#E5E0D8]/40 md:block" />}>
            <NavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-1 sm:gap-3">
          <Button variant="ghost" size="icon" asChild aria-label="Wishlist" className="text-[#141414] hover:bg-transparent hover:text-[#A68A64]">
            <Link href="/wishlist"><Heart className="h-[18px] w-[18px]" strokeWidth={1.5} /></Link>
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label="Cart" className="relative text-[#141414] hover:bg-transparent hover:text-[#A68A64]">
            <Link href="/cart">
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {isReady && itemCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-[16px] min-w-[16px] items-center justify-center bg-[#141414] px-1 text-[9px] font-medium text-white">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              ) : null}
            </Link>
          </Button>

          {isPending ? (
            <div className="ml-1 h-9 w-20 animate-pulse bg-[#E5E0D8]/40" />
          ) : session?.user ? (
            <div className="ml-1 flex items-center gap-3">
              <Link href="/account" className="hidden items-center text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414] sm:inline-flex">
                <User className="mr-1.5 h-4 w-4" strokeWidth={1.5} />{session.user.name?.split(" ")[0] ?? "Account"}
              </Link>
              <button onClick={handleSignOut} className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">
                Sign out
              </button>
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-4">
              <Link href="/sign-in" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">Sign in</Link>
              <Link href="/sign-up" className="hidden border border-[#141414] px-4 py-2 text-[11px] uppercase tracking-[0.12em] text-[#141414] transition hover:bg-[#141414] hover:text-white sm:inline-flex">Sign up</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
