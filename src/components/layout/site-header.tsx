"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ChevronDown, Heart, Search, ShoppingBag, User } from "lucide-react";

import { BrandMark } from "@/components/layout/brand";
import { useCart } from "@/components/cart/cart-store";
import { authClient } from "@/lib/auth-client";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type MenuKey = "men" | "women" | "kids" | "footwear" | "accessories";

type NavItem = {
  label: string;
  href: string;
  menu?: MenuKey;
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

function NavLinksDesktop({ onMenu }: { onMenu: (menu: MenuKey | null) => void }) {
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

const menuConfig: Record<MenuKey, { title: string; href: string; image: string; featureLabel: string; feature: string; columns: { heading: string; links: { label: string; href: string }[] }[] }> = {
  men: {
    title: "MEN",
    href: "/products?category=men",
    image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menswear1.jpeg",
    featureLabel: "SEASONAL EDIT",
    feature: "Modern Menswear",
    columns: [
      { heading: "MEN / READY-TO-WEAR", links: [{ label: "New Arrivals", href: "/products?category=men" }, { label: "Tailored Outerwear", href: "/products?category=men" }, { label: "Everyday Layers", href: "/products?category=men" }] },
      { heading: "FOOTWEAR", links: [{ label: "All Men's Footwear", href: "/products?category=footwear" }, { label: "Leather Loafers", href: "/products?category=footwear" }, { label: "Minimalist Sneakers", href: "/products?category=footwear" }] },
      { heading: "ACCESSORIES", links: [{ label: "All Accessories", href: "/products?category=accessories" }, { label: "Watches & Straps", href: "/products?category=accessories" }, { label: "Leather Goods", href: "/products?category=accessories" }] },
    ],
  },
  women: {
    title: "WOMEN",
    href: "/products?category=women",
    image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear2.avif",
    featureLabel: "SEASONAL EDIT",
    feature: "The Women's Edit",
    columns: [
      { heading: "WOMEN / READY-TO-WEAR", links: [{ label: "New Arrivals", href: "/products?category=women" }, { label: "The Women's Collection", href: "/products?category=women" }, { label: "Knitwear & Layers", href: "/products?category=women" }] },
      { heading: "FOOTWEAR", links: [{ label: "All Women's Footwear", href: "/products?category=footwear" }, { label: "Everyday Walkers", href: "/products?category=footwear" }, { label: "Refined Sneakers", href: "/products?category=footwear" }] },
      { heading: "ACCESSORIES", links: [{ label: "All Accessories", href: "/products?category=accessories" }, { label: "Crossbody & Totes", href: "/products?category=accessories" }, { label: "Finishing Touches", href: "/products?category=accessories" }] },
    ],
  },
  kids: {
    title: "KIDS",
    href: "/products?category=kids",
    image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childwear1.avif",
    featureLabel: "JUNIOR ATELIER",
    feature: "The Kids' Edit",
    columns: [
      { heading: "KIDS / APPAREL", links: [{ label: "New Arrivals", href: "/products?category=kids" }, { label: "Soft Merino Knits", href: "/products?category=kids" }, { label: "Everyday Essentials", href: "/products?category=kids" }] },
      { heading: "KIDS / FOOTWEAR", links: [{ label: "All Kids' Footwear", href: "/products?category=footwear" }, { label: "Slip-On Walkers", href: "/products?category=footwear" }, { label: "Court Sneakers", href: "/products?category=footwear" }] },
      { heading: "AGE GROUPS", links: [{ label: "Little Kids (2–5Y)", href: "/products?category=kids" }, { label: "Junior Edit (6–12Y)", href: "/products?category=kids" }, { label: "Seasonal Sets", href: "/products?category=kids" }] },
    ],
  },
  footwear: {
    title: "FOOTWEAR",
    href: "/products?category=footwear",
    image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot2.avif",
    featureLabel: "CRAFTED WALK",
    feature: "Signature Footwear",
    columns: [
      { heading: "SILHOUETTES", links: [{ label: "All Footwear", href: "/products?category=footwear" }, { label: "Leather Loafers & Slides", href: "/products?category=footwear" }, { label: "Everyday Walkers", href: "/products?category=footwear" }] },
      { heading: "SNEAKERS", links: [{ label: "Court Sneakers", href: "/products?category=footwear" }, { label: "Heritage Runners", href: "/products?category=footwear" }, { label: "Minimalist Low-Tops", href: "/products?category=footwear" }] },
      { heading: "BY COLLECTION", links: [{ label: "Men's Footwear", href: "/products?category=men" }, { label: "Women's Footwear", href: "/products?category=women" }, { label: "Kids' Footwear", href: "/products?category=kids" }] },
    ],
  },
  accessories: {
    title: "ACCESSORIES",
    href: "/products?category=accessories",
    image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-2.avif",
    featureLabel: "FINISHING TOUCHES",
    feature: "The Accessory Edit",
    columns: [
      { heading: "SMALL LEATHER & BAGS", links: [{ label: "All Accessories", href: "/products?category=accessories" }, { label: "Crossbody & Bags", href: "/products?category=accessories" }, { label: "Wallets & Cardholders", href: "/products?category=accessories" }] },
      { heading: "FINISHING TOUCHES", links: [{ label: "Beaded & Woven Bracelets", href: "/products?category=accessories" }, { label: "Classic Timepieces", href: "/products?category=accessories" }, { label: "Everyday Sets", href: "/products?category=accessories" }] },
      { heading: "CURATED EDITS", links: [{ label: "Men's Accessories", href: "/products?category=men" }, { label: "Women's Accessories", href: "/products?category=women" }, { label: "Giftable Pieces", href: "/products?category=accessories" }] },
    ],
  },
};

function MegaMenu({ openMenu, onMenu }: { openMenu: MenuKey | null; onMenu: (menu: MenuKey | null) => void }) {
  if (!openMenu) return null;
  const menu = menuConfig[openMenu];

  return (
    <div className="absolute left-1/2 top-full z-50 w-[92vw] max-w-[820px] -translate-x-1/2 pt-1" onMouseEnter={() => onMenu(openMenu)} onMouseLeave={() => onMenu(null)}>
      <div className="grid grid-cols-[1fr_1fr_1fr_170px] items-start gap-8 border border-[#E5E0D8] bg-[#F8F6F2] px-8 py-7">
        {menu.columns.map((column) => (
          <div key={column.heading}>
            <p className="mb-3 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">{column.heading}</p>
            <div className="space-y-2">
              {column.links.map((link) => (
                <Link key={`${column.heading}-${link.label}`} href={link.href} className="block font-serif text-[16px] leading-relaxed text-[#141414] transition-colors hover:text-[#A68A64]">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
        <Link href={menu.href} className="group block w-[170px]">
          <div className="relative h-[180px] w-[170px] overflow-hidden bg-[#EFECE6]">
            <Image src={menu.image} alt={`${menu.title} seasonal edit`} fill className="object-cover sepia-[.12] saturate-[.82] brightness-[.96] transition-transform duration-700 group-hover:scale-[1.03]" sizes="170px" />
          </div>
          <p className="mt-2.5 text-[10px] uppercase tracking-[0.14em] text-[#A68A64]">{menu.featureLabel}</p>
          <p className="mt-1 font-serif text-[15px] text-[#141414]">{menu.feature}</p>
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
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!session?.user) {
      setWishlistCount(0);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setWishlistCount((data.items ?? []).length);
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user, pathname]);

  async function handleSignOut() {
    setAccountOpen(false);
    setWishlistCount(0);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const bagCount = isReady ? itemCount : 0;

  return (
    <header
      data-site-header
      onMouseLeave={() => setOpenMenu(null)}
      className={cn(
        "sticky top-0 z-50 w-full border-b border-stone-900/10 transition-all duration-300",
        scrolled
          ? "h-16 bg-[#FAF8F5]/85 backdrop-blur-md shadow-[0_2px_20px_rgba(0,0,0,0.03)]"
          : "h-20 bg-[#FAF8F5]",
      )}
    >
      <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[auto_1fr_auto] items-center px-6 lg:px-12">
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

        <div className="flex items-center justify-end gap-5 sm:gap-6">
          <button type="button" onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="text-stone-700 transition-colors hover:text-stone-950">
            <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </button>

          <Link href="/wishlist" aria-label="Wishlist" className="relative text-stone-700 transition-colors hover:text-stone-950">
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {wishlistCount > 0 ? (
              <span className="absolute -right-2 -top-1.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#A68A64] px-1 text-[10px] font-medium tabular-nums text-[#FAF8F5] ring-2 ring-[#FAF8F5]">
                {wishlistCount}
              </span>
            ) : null}
          </Link>

          <Link href="/cart" aria-label="Shopping Bag" className="relative flex items-center gap-1.5 text-stone-800 transition-transform hover:text-stone-950 active:scale-95">
            <div className="relative">
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {bagCount > 0 ? (
                <span className="absolute -right-2 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-stone-900 px-1 text-[10px] font-semibold tabular-nums text-[#FAF8F5] ring-2 ring-[#FAF8F5]">
                  {bagCount}
                </span>
              ) : null}
            </div>
          </Link>

          <div className="hidden h-4 w-[1px] bg-stone-300 sm:block" />

          {isPending ? (
            <div className="hidden h-4 w-24 animate-pulse bg-[#E5E0D8]/40 sm:block" />
          ) : session?.user ? (
            <div ref={accountRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
                className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-stone-800 transition-colors hover:text-stone-950"
              >
                <User className="h-4 w-4 text-stone-600" strokeWidth={1.5} />
                <span>{(session.user.name?.split(" ")[0] ?? "Account").toUpperCase()}</span>
                <ChevronDown className={cn("h-3 w-3 text-stone-500 transition-transform duration-200", accountOpen && "rotate-180")} />
              </button>

              {accountOpen ? (
                <div className="absolute right-0 mt-3 w-44 border border-stone-200 bg-[#FAF8F5] py-2 text-[11px] uppercase tracking-[0.14em] shadow-lg">
                  <Link href="/orders" className="block px-4 py-2.5 text-stone-700 hover:bg-stone-100 hover:text-stone-950">
                    My Orders
                  </Link>
                  <Link href="/wishlist" className="block px-4 py-2.5 text-stone-700 hover:bg-stone-100 hover:text-stone-950">
                    Saved Pieces
                  </Link>
                  <Link href="/account" className="block px-4 py-2.5 text-stone-700 hover:bg-stone-100 hover:text-stone-950">
                    Account
                  </Link>
                  <div className="my-1 border-t border-stone-200" />
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full px-4 py-2.5 text-left text-stone-500 transition-colors hover:bg-stone-100 hover:text-red-700"
                  >
                    Sign Out
                  </button>
                </div>
              ) : null}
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
