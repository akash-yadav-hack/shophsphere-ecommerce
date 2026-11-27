import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCategories } from "@/lib/catalog";

type Props = {
  search?: string;
  category?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
};

export async function ProductFilters({ search, category, sort, minPrice, maxPrice }: Props) {
  const categories = await getCategories();
  const fieldClass = "h-11 rounded-md border-[#DED7CB] bg-white px-3.5 text-sm text-[#29251F] placeholder:text-[#625F59] focus-visible:ring-[#C3A77D]/30";

  return (
    <form className="grid gap-5 border border-[#DED7CB] bg-white p-5 sm:p-6 md:grid-cols-2 xl:grid-cols-5">
      <div className="space-y-2 xl:col-span-2">
        <Label htmlFor="search" className="text-xs font-medium uppercase tracking-[0.14em] text-[#625F59]">Search</Label>
        <Input id="search" name="search" defaultValue={search} placeholder="Search products..." className={fieldClass} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category" className="text-xs font-medium uppercase tracking-[0.14em] text-[#625F59]">Category</Label>
        <select id="category" name="category" defaultValue={category ?? ""} className={`${fieldClass} w-full`}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sort" className="text-xs font-medium uppercase tracking-[0.14em] text-[#625F59]">Sort</Label>
        <select id="sort" name="sort" defaultValue={sort ?? "newest"} className={`${fieldClass} w-full`}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-[0.14em] text-[#625F59]">Price range</Label>
        <div className="flex gap-2">
          <Input name="minPrice" type="number" min="0" defaultValue={minPrice} placeholder="Min" className={fieldClass} />
          <Input name="maxPrice" type="number" min="0" defaultValue={maxPrice} placeholder="Max" className={fieldClass} />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 md:col-span-2 xl:col-span-5">
        <Button type="submit" className="min-w-[120px] rounded-none bg-[#29251F] text-white hover:bg-[#29251F]/90">Apply Filters</Button>
        <Button type="button" variant="outline" asChild className="min-w-[120px] rounded-none border-[#DED7CB] bg-transparent hover:bg-[#DED7CB]/40">
          <a href="/products">Reset</a>
        </Button>
      </div>
    </form>
  );
}
