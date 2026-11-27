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
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
];

function NavLink({ href, label, mobile = false }: { href: string; label: string; mobile?: boolean }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={cn(
        "text-sm font-medium transition-colors duration-200",
        mobile
          ? "rounded-md px-3 py-2.5 hover:bg-[#DED7CB]"
          : "relative px-1 py-2 text-[#625F59] hover:text-[#29251F]",
        active && (mobile ? "bg-[#DED7CB] text-[#29251F]" : "text-[#29251F]"),
      )}
    >
      {label}
      {!mobile && active ? <span className="absolute inset-x-0 -bottom-[21px] h-px bg-[#29251F]" /> : null}
    </Link>
  );
}

function NavLinks({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav className={cn(mobile ? "mt-8 flex flex-col gap-1" : "hidden items-center gap-7 md:flex")}>
      {navItems.map((item) => (
        <NavLink key={item.href} {...item} mobile={mobile} />
      ))}
      {mobile ? (
        <>
          <NavLink href="/wishlist" label="Wishlist" mobile />
          <NavLink href="/cart" label="Cart" mobile />
          <NavLink href="/account" label="My Account" mobile />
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
    <header className="sticky top-0 z-50 border-b border-[#DED7CB] bg-[#F5F1E9]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 md:gap-10">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-[#29251F] hover:bg-[#DED7CB]" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] border-[#DED7CB] bg-[#F5F1E9] px-5">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <div className="pt-2"><BrandMark className="text-[1.5rem]" /></div>
              <Suspense fallback={<div className="mt-8 h-40 animate-pulse rounded bg-[#DED7CB]" />}>
                <NavLinks mobile />
              </Suspense>
            </SheetContent>
          </Sheet>

          <BrandMark />
          <Suspense fallback={<div className="hidden h-8 w-56 animate-pulse rounded bg-[#DED7CB] md:block" />}>
            <NavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="icon" asChild aria-label="Wishlist" className="text-[#29251F] hover:bg-[#DED7CB]">
            <Link href="/wishlist"><Heart className="h-[19px] w-[19px]" /></Link>
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label="Cart" className="relative text-[#29251F] hover:bg-[#DED7CB]">
            <Link href="/cart">
              <ShoppingBag className="h-[19px] w-[19px]" />
              {isReady && itemCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#29251F] px-1 text-[10px] font-medium text-white">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              ) : null}
            </Link>
          </Button>

          {isPending ? (
            <div className="ml-1 h-9 w-20 animate-pulse rounded-full bg-[#DED7CB]" />
          ) : session?.user ? (
            <div className="ml-1 flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild className="hidden rounded-full px-3 text-[#29251F] hover:bg-[#DED7CB] sm:inline-flex">
                <Link href="/account"><User className="mr-1.5 h-4 w-4" />{session.user.name?.split(" ")[0] ?? "Account"}</Link>
              </Button>
              <Button variant="outline" size="sm" onClick={handleSignOut} className="rounded-full border-[#DED7CB] bg-transparent px-4 hover:bg-[#DED7CB]">
                Sign out
              </Button>
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild className="rounded-full px-4 text-[#29251F] hover:bg-[#DED7CB]"><Link href="/sign-in">Sign in</Link></Button>
              <Button size="sm" asChild className="rounded-full bg-[#29251F] px-4 text-white hover:bg-[#29251F]/90"><Link href="/sign-up">Sign up</Link></Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
