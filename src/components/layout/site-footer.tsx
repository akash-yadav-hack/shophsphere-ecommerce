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
      { href: "/wishlist", label: "Wishlist" },
      { href: "/cart", label: "Cart" },
      { href: "/checkout", label: "Checkout" },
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
    <footer className="border-t border-[#DED7CB] bg-[#F5F1E9]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <BrandMark className="text-[1.5rem]" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#625F59]">
            A premium contemporary fashion destination for considered clothing, footwear, and accessories.
          </p>
        </div>
        {cols.map((col) => (
          <div key={col.title}>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#29251F]">{col.title}</h4>
            <ul className="mt-4 space-y-3 text-sm text-[#625F59]">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="transition-colors hover:text-[#29251F]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#DED7CB] py-5 text-center text-xs tracking-wide text-[#625F59]">
        © 2026 ShopSphere. All rights reserved.
      </div>
    </footer>
  );
}
