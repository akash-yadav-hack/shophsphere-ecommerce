"use client";

import Link from "next/link";
import { Menu, ShoppingCart, Heart, User } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/components/cart/cart-store";
import { authClient } from "@/lib/auth-client";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
];

function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`rounded-md px-3 py-2 text-sm font-medium hover:bg-accent ${
            pathname === item.href ? "bg-accent" : ""
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function MobileNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="mt-8 flex flex-col gap-2">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`rounded-md px-3 py-2 text-sm font-medium hover:bg-accent ${
            pathname === item.href ? "bg-accent" : ""
          }`}
        >
          {item.label}
        </Link>
      ))}
      <Link href="/cart" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent">Cart</Link>
      <Link href="/wishlist" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent">Wishlist</Link>
      <Link href="/account" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent">My Account</Link>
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
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <Suspense fallback={<div className="mt-8 h-40 animate-pulse rounded bg-muted" />}>
                <MobileNavLinks />
              </Suspense>
            </SheetContent>
          </Sheet>

          <Link href="/" className="text-xl font-bold tracking-tight">
            ShopSphere
          </Link>

          <Suspense fallback={<div className="hidden h-9 w-64 animate-pulse rounded bg-muted md:block" />}>
            <NavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" asChild aria-label="Wishlist">
            <Link href="/wishlist"><Heart className="h-5 w-5" /></Link>
          </Button>
          <Button variant="ghost" size="icon" asChild aria-label="Cart" className="relative">
            <Link href="/cart">
              <ShoppingCart className="h-5 w-5" />
              {isReady && itemCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              ) : null}
            </Link>
          </Button>

          {isPending ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
          ) : session?.user ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/account"><User className="mr-1 h-4 w-4" />{session.user.name?.split(" ")[0] ?? "Account"}</Link>
              </Button>
              <Button variant="outline" size="sm" onClick={handleSignOut}>Sign out</Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild><Link href="/sign-in">Sign in</Link></Button>
              <Button size="sm" asChild><Link href="/sign-up">Sign up</Link></Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
