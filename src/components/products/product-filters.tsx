"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronDown, Columns2, LayoutGrid, SlidersHorizontal, X } from "lucide-react";

type Category = { id: string; name: string; slug: string };
type Props = {
  categories: Category[];
  search?: string;
  category?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  view?: "4" | "2";
};

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name" },
];

export function ProductFilters({ categories, search, category, sort = "newest", minPrice, maxPrice, view = "4" }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [filtersOpen, setFiltersOpen] = useState(Boolean(minPrice || maxPrice));
  const [searchValue, setSearchValue] = useState(search ?? "");
  const activeFilterCount = (minPrice ? 1 : 0) + (maxPrice ? 1 : 0);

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
    <div className={`sticky top-[64px] z-30 border-y border-[#E5E0D8] bg-[#FAF8F5]/95 backdrop-blur-sm ${isPending ? "opacity-70" : ""}`}>
      <div className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            href={categoryHref(undefined)}
            className={`shrink-0 border-b pb-1 text-[11px] uppercase tracking-[0.14em] transition-colors ${
              !activeCategory ? "border-[#141414] font-medium text-[#141414]" : "border-transparent text-[#6E6A65] hover:text-[#141414]"
            }`}
          >
            All
          </Link>
          {categories.map((c) => {
            const active = activeCategory === c.slug;
            return (
              <div key={c.id} className="flex shrink-0 items-center gap-3">
                <span className="text-[10px] text-[#A68A64]/60" aria-hidden="true">•</span>
                <Link
                  href={categoryHref(c.slug)}
                  className={`shrink-0 border-b pb-1 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    active ? "border-[#141414] font-medium text-[#141414]" : "border-transparent text-[#6E6A65] hover:text-[#141414]"
                  }`}
                >
                  {c.name}
                </Link>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 lg:justify-end">
          <form onSubmit={onSearchSubmit} className="relative flex items-center">
            <input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search"
              aria-label="Search products"
              className="w-36 border-b border-[#141414]/25 bg-transparent py-1 pr-5 text-xs text-[#141414] outline-none transition-colors placeholder:text-[#6E6A65] focus:border-[#141414] sm:w-44"
            />
            {searchValue ? (
              <button
                type="button"
                onClick={() => {
                  setSearchValue("");
                  pushParams({ search: undefined });
                }}
                aria-label="Clear search"
                className="absolute right-0 p-0.5 text-[#6E6A65] transition-colors hover:text-[#141414]"
              >
                <X className="h-3 w-3" strokeWidth={1.75} />
              </button>
            ) : null}
          </form>

          <label className="relative flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#6E6A65]">
            <span>Sort by</span>
            <div className="relative flex items-center">
              <select
                value={sort}
                onChange={(e) => pushParams({ sort: e.target.value || undefined })}
                className="appearance-none border-0 bg-transparent py-1 pr-4 text-[11px] font-medium uppercase tracking-[0.12em] text-[#141414] outline-none cursor-pointer"
                aria-label="Sort products"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 h-3 w-3 text-[#6E6A65]" strokeWidth={1.5} />
            </div>
          </label>

          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#141414] transition-colors hover:text-[#A68A64]"
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal className="h-3 w-3 text-[#A68A64]" strokeWidth={1.5} />
            <span>Filters {filtersOpen ? "−" : "+"}</span>
            {activeFilterCount > 0 ? (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#A68A64] px-1 text-[9px] font-medium text-[#FAF8F5]">
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          <div className="hidden items-center gap-1 border-l border-[#E5E0D8] pl-4 lg:flex" role="group" aria-label="Grid view">
            <button
              type="button"
              onClick={() => pushParams({ view: "4" })}
              aria-label="4-column grid view"
              aria-pressed={view !== "2"}
              className={`p-1 transition-colors ${view !== "2" ? "text-[#141414]" : "text-[#6E6A65]/60 hover:text-[#141414]"}`}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => pushParams({ view: "2" })}
              aria-label="2-column grid view"
              aria-pressed={view === "2"}
              className={`p-1 transition-colors ${view === "2" ? "text-[#141414]" : "text-[#6E6A65]/60 hover:text-[#141414]"}`}
            >
              <Columns2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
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
