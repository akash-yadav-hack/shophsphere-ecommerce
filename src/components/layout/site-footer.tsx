import Link from "next/link";

import { BrandMark } from "@/components/layout/brand";

const cols = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All Products" },
      { href: "/categories", label: "Categories" },
      { href: "/cart", label: "Cart" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/account", label: "My Account" },
      { href: "/orders", label: "My Orders" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/returns", label: "Returns" },
      { href: "/cart", label: "Cart" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/products", label: "Browse Products" },
      { href: "mailto:support@shopsphere.dev", label: "support@shopsphere.dev" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[#141414] bg-[#141414] text-[#F8F6F2]">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-6 py-16 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:px-10">
        <div>
          <BrandMark variant="stacked" onDark className="h-36 w-36" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-[#F8F6F2]/70">
            Considered luxury for everyday life.
          </p>
        </div>
        {cols.map((col) => (
          <div key={col.title}>
            <h4 className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#F8F6F2]">
              {col.title}
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-[#F8F6F2]/65">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="transition-colors hover:text-[#A68A64]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/15 py-6 text-center text-[11px] uppercase tracking-[0.12em] text-[#F8F6F2]/55">
        © 2026 ShopSphere. All rights reserved.
      </div>
    </footer>
  );
}
