"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { BrandMark } from "@/components/layout/brand";
import { useCart } from "@/components/cart/cart-store";
import { authClient } from "@/lib/auth-client";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  menu?: "men" | "women";
};

const navItems: NavItem[] = [
  { label: "NEW IN", href: "/products" },
  { label: "MEN", href: "/products?category=men", menu: "men" },
  { label: "WOMEN", href: "/products?category=women", menu: "women" },
  { label: "KIDS", href: "/products?category=kids" },
  { label: "FOOTWEAR", href: "/products?category=footwear" },
  { label: "ACCESSORIES", href: "/products?category=accessories" },
];

function IconSearch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="6.25" />
      <path d="M16 16l4.25 4.25" />
    </svg>
  );
}

function IconHeart({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 20.25S3.75 15.5 3.75 9.75A4.5 4.5 0 0 1 12 7.5a4.5 4.5 0 0 1 8.25 2.25c0 5.75-8.25 10.5-8.25 10.5Z" />
    </svg>
  );
}

function IconBag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 8.25h14l-.9 10.1a1.5 1.5 0 0 1-1.5 1.4H7.4a1.5 1.5 0 0 1-1.5-1.4L5 8.25Z" />
      <path d="M8.75 8.25V6.5a3.25 3.25 0 0 1 6.5 0v1.75" />
    </svg>
  );
}

function IconUser({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="3.25" />
      <path d="M4.75 19.25c0-3.2 3.1-5.75 7.25-5.75s7.25 2.55 7.25 5.75" />
    </svg>
  );
}

function IconMenu({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M4 8.5h16M4 15.5h16" />
    </svg>
  );
}

function isActiveHref(href: string, pathname: string, searchParams: URLSearchParams) {
  const [path, query = ""] = href.split("?");
  const params = new URLSearchParams(query);
  const category = params.get("category");
  if (path === "/products" && category) {
    return pathname === "/products" && searchParams.get("category") === category;
  }
  if (href === "/products") {
    return pathname === "/products" && !searchParams.get("category");
  }
  return pathname === path || pathname.startsWith(`${path}/`);
}

function NavLinksDesktop({ onMenu }: { onMenu: (menu: "men" | "women" | null) => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <nav className="hidden items-center justify-center gap-6 xl:gap-8 lg:flex" aria-label="Primary">
      {navItems.map((item) => {
        const active = isActiveHref(item.href, pathname, searchParams);
        return (
          <div key={item.label} className="relative" onMouseEnter={() => onMenu(item.menu ?? null)} onMouseLeave={() => onMenu(null)}>
            <Link
              href={item.href}
              className={cn(
                "relative whitespace-nowrap py-2 font-sans text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-200",
                active ? "text-[#141414]" : "text-[#141414]/70 hover:text-[#141414]",
              )}
            >
              {item.label}
              {active ? <span className="absolute inset-x-0 -bottom-[27px] h-[1.5px] bg-[#A68A64]" /> : null}
            </Link>
            {item.menu ? <div className="absolute -inset-x-4 top-full h-4" /> : null}
          </div>
        );
      })}
    </nav>
  );
}

function MegaMenu({ openMenu, onMenu }: { openMenu: "men" | "women" | null; onMenu: (menu: "men" | "women" | null) => void }) {
  if (!openMenu) return null;
  const title = openMenu === "men" ? "MEN" : "WOMEN";
  const featureHref = openMenu === "men" ? "/products?category=men" : "/products?category=women";
  const featureImage = openMenu === "men" ? "/images/catalog/men/menswear1.jpeg" : "/images/catalog/women/womenwear1.avif";

  return (
    <div className="absolute left-1/2 top-full z-50 w-[92vw] max-w-[820px] -translate-x-1/2 pt-1" onMouseEnter={() => onMenu(openMenu)} onMouseLeave={() => onMenu(null)}>
      <div className="grid grid-cols-[1fr_1fr_1fr_170px] items-start gap-8 border border-[#E5E0D8] bg-[#F8F6F2] px-8 py-7">
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">{title} / READY-TO-WEAR</p>
          <div className="space-y-2">
            <Link href={featureHref} className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">New Arrivals</Link>
            <Link href="/products" className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">The Collection</Link>
            <Link href={featureHref} className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">Signature Pieces</Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">FOOTWEAR</p>
          <div className="space-y-2">
            <Link href="/products?category=footwear" className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">All Footwear</Link>
            <Link href="/products?category=footwear" className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">Everyday Walkers</Link>
            <Link href="/products?category=footwear" className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">Refined Sneakers</Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">ACCESSORIES</p>
          <div className="space-y-2">
            <Link href="/products?category=accessories" className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">All Accessories</Link>
            <Link href="/products?category=accessories" className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">Finishing Touches</Link>
            <Link href="/wishlist" className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">Saved Pieces</Link>
          </div>
        </div>
        <Link href={featureHref} className="group block w-[170px]">
          <div className="relative h-[180px] w-[170px] overflow-hidden bg-[#EFECE6]">
            <Image src={featureImage} alt={`${title} seasonal edit`} fill className="object-cover sepia-[.12] saturate-[.82] brightness-[.96] transition-transform duration-700 group-hover:scale-[1.03]" sizes="170px" />
          </div>
          <p className="mt-2.5 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">Seasonal Edit</p>
          <p className="mt-1 font-serif text-[15px] text-[#141414]">{title === "MEN" ? "Modern Menswear" : "The Women’s Edit"}</p>
        </Link>
      </div>
    </div>
  );
}

function SearchForm({ className, onDone }: { className?: string; onDone?: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("search") ?? "");

  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
        onDone?.();
      }}
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search the collection"
        aria-label="Search products"
        className="w-full border-b border-[#141414]/30 bg-transparent py-2 text-sm text-[#141414] outline-none placeholder:text-[#6E6A65] focus:border-[#141414]"
      />
    </form>
  );
}

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const { itemCount, isReady } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"men" | "women" | null>(null);
  const [wishlistHasItems, setWishlistHasItems] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setWishlistHasItems((data.items ?? []).length > 0);
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user, pathname]);

  const showWishlistDot = Boolean(session?.user) && wishlistHasItems;

  async function handleSignOut() {
    setWishlistHasItems(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const cartLabel = isReady && itemCount > 0 ? String(itemCount).padStart(2, "0") : "00";

  return (
    <header data-site-header className="sticky top-0 z-50 border-b border-[#E5E0D8] bg-[#F8F6F2]/95 backdrop-blur-md" onMouseLeave={() => setOpenMenu(null)}>
      <div className="mx-auto grid h-[76px] max-w-7xl grid-cols-[auto_1fr_auto] items-center px-6">
        <div className="flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <button type="button" className="inline-flex h-9 w-9 items-center justify-center text-[#141414] lg:hidden" aria-label="Open menu">
                <IconMenu className="h-[18px] w-[18px]" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[320px] border-[#E5E0D8] bg-[#F8F6F2] px-6 py-8">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <BrandMark />
              <nav className="mt-10 flex flex-col">
                {navItems.map((item) => (
                  <SheetClose key={item.label} asChild>
                    <Link href={item.href} className="border-b border-[#E5E0D8] py-4 font-heading text-2xl text-[#141414]">
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild><Link href="/wishlist" className="border-b border-[#E5E0D8] py-4 font-heading text-2xl text-[#141414]">Wishlist</Link></SheetClose>
                <SheetClose asChild><Link href="/cart" className="border-b border-[#E5E0D8] py-4 font-heading text-2xl text-[#141414]">Cart</Link></SheetClose>
              </nav>
              <div className="mt-8">
                <Suspense fallback={null}>
                  <SearchForm onDone={() => {}} />
                </Suspense>
              </div>
            </SheetContent>
          </Sheet>
          <BrandMark />
        </div>

        <div className="hidden justify-center lg:flex">
          <Suspense fallback={<div className="h-6 w-96 animate-pulse bg-[#E5E0D8]/40" />}>
            <NavLinksDesktop onMenu={setOpenMenu} />
          </Suspense>
        </div>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="inline-flex h-9 w-9 items-center justify-center text-[#141414] transition hover:text-[#A68A64]">
            <IconSearch className="h-[18px] w-[18px]" />
          </button>

          <Link href="/wishlist" aria-label="Wishlist" className="relative inline-flex h-9 w-9 items-center justify-center text-[#141414] transition hover:text-[#A68A64]">
            <IconHeart className="h-[18px] w-[18px]" />
            {showWishlistDot ? <span className="absolute right-1.5 top-2 h-[5px] w-[5px] rounded-full bg-[#A68A64]" /> : null}
          </Link>

          <Link href="/cart" aria-label="Cart" className="inline-flex h-9 items-center gap-1.5 px-1 text-[#141414] transition hover:text-[#A68A64]">
            <IconBag className="h-[18px] w-[18px]" />
            <span className="font-heading text-[12px] leading-none text-[#141414]">{cartLabel}</span>
          </Link>

          <span className="mx-1 hidden h-4 w-px bg-[#E5E0D8] sm:block" />

          {isPending ? (
            <div className="hidden h-4 w-24 animate-pulse bg-[#E5E0D8]/40 sm:block" />
          ) : session?.user ? (
            <div className="hidden items-center gap-3 sm:flex">
              <Link href="/account" className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#141414] hover:text-[#A68A64]">
                <IconUser className="h-[18px] w-[18px]" />
                <span>{(session.user.name?.split(" ")[0] ?? "Account").toUpperCase()}</span>
              </Link>
              <button onClick={handleSignOut} className="text-[10px] uppercase tracking-[0.14em] text-[#141414]/60 transition hover:text-[#141414]">
                Sign Out
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-4 sm:flex">
              <Link href="/sign-in" className="text-[11px] uppercase tracking-[0.14em] text-[#141414]/70 hover:text-[#141414]">Sign in</Link>
              <Link href="/sign-up" className="border border-[#141414] px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#141414] transition hover:bg-[#141414] hover:text-white">Sign up</Link>
            </div>
          )}
        </div>
      </div>

      <div className={cn("overflow-hidden border-t border-[#E5E0D8] transition-all duration-300", searchOpen ? "max-h-20 opacity-100" : "max-h-0 border-transparent opacity-0")}>
        <div className="mx-auto max-w-[1600px] px-6 py-3 lg:px-10">
          <Suspense fallback={null}>
            <SearchForm className="mx-auto max-w-xl" onDone={() => setSearchOpen(false)} />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={null}>
        <MegaMenu openMenu={openMenu} onMenu={setOpenMenu} />
      </Suspense>
    </header>
  );
}
