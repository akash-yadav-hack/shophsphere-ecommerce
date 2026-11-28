"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

type Category = { id: string; name: string; slug: string };
type Props = {
  categories: Category[];
  search?: string;
  category?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
};

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name" },
];

export function ProductFilters({ categories, search, category, sort = "newest", minPrice, maxPrice }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [filtersOpen, setFiltersOpen] = useState(Boolean(minPrice || maxPrice));
  const [searchValue, setSearchValue] = useState(search ?? "");

  function pushParams(updates: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  }

  function categoryHref(slug?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) params.set("category", slug);
    else params.delete("category");
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }

  function onSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pushParams({ search: searchValue.trim() || undefined });
  }

  const activeCategory = category ?? "";

  return (
    <div className={`sticky top-[72px] z-30 border-y border-[#E5E0D8] bg-[#F8F6F2]/95 backdrop-blur-sm ${isPending ? "opacity-70" : ""}`}>
      <div className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-6 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            href={categoryHref(undefined)}
            className={`shrink-0 border-b pb-1 text-[11px] uppercase tracking-[0.12em] transition-colors ${
              !activeCategory ? "border-[#141414] text-[#141414]" : "border-transparent text-[#6E6A65] hover:text-[#141414]"
            }`}
          >
            All
          </Link>
          {categories.map((c) => {
            const active = activeCategory === c.slug;
            return (
              <Link
                key={c.id}
                href={categoryHref(c.slug)}
                className={`shrink-0 border-b pb-1 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  active ? "border-[#141414] text-[#141414]" : "border-transparent text-[#6E6A65] hover:text-[#141414]"
                }`}
              >
                {c.name}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
          <form onSubmit={onSearchSubmit} className="flex items-center">
            <input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search"
              aria-label="Search products"
              className="w-40 border-b border-[#141414]/30 bg-transparent py-1.5 text-sm text-[#141414] outline-none placeholder:text-[#6E6A65] focus:border-[#141414] sm:w-52"
            />
          </form>

          <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">
            <span>Sort</span>
            <select
              value={sort}
              onChange={(e) => pushParams({ sort: e.target.value || undefined })}
              className="border-0 bg-transparent py-1.5 pr-1 text-[11px] uppercase tracking-[0.12em] text-[#141414] outline-none"
              aria-label="Sort products"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className="text-[11px] uppercase tracking-[0.12em] text-[#141414] hover:text-[#A68A64]"
            aria-expanded={filtersOpen}
          >
            Filters {filtersOpen ? "−" : "+"}
          </button>
        </div>
      </div>

      {filtersOpen ? (
        <div className="border-t border-[#E5E0D8] py-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const min = (form.elements.namedItem("minPrice") as HTMLInputElement).value;
              const max = (form.elements.namedItem("maxPrice") as HTMLInputElement).value;
              pushParams({ minPrice: min || undefined, maxPrice: max || undefined });
            }}
            className="flex flex-wrap items-end gap-x-6 gap-y-4"
          >
            <label className="block">
              <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Min Price</span>
              <input
                name="minPrice"
                type="number"
                min="0"
                defaultValue={minPrice ?? ""}
                placeholder="₹0"
                className="w-36 border-b border-[#141414]/30 bg-transparent py-2 text-sm text-[#141414] outline-none placeholder:text-[#6E6A65] focus:border-[#141414]"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Max Price</span>
              <input
                name="maxPrice"
                type="number"
                min="0"
                defaultValue={maxPrice ?? ""}
                placeholder="₹10000"
                className="w-36 border-b border-[#141414]/30 bg-transparent py-2 text-sm text-[#141414] outline-none placeholder:text-[#6E6A65] focus:border-[#141414]"
              />
            </label>
            <button type="submit" className="pb-2 text-[11px] uppercase tracking-[0.12em] text-[#141414] underline decoration-[#A68A64]/50 underline-offset-4 hover:text-[#A68A64]">
              Apply
            </button>
            <Link href="/products" className="pb-2 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">
              Clear All
            </Link>
          </form>
        </div>
      ) : null}
    </div>
  );
}
