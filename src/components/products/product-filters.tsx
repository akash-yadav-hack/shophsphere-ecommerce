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

  return (
    <form className="grid gap-4 rounded-xl border p-4 md:grid-cols-5">
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="search">Search</Label>
        <Input id="search" name="search" defaultValue={search} placeholder="Search products..." />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          name="category"
          defaultValue={category ?? ""}
          className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sort">Sort</Label>
        <select
          id="sort"
          name="sort"
          defaultValue={sort ?? "newest"}
          className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label>Price range</Label>
        <div className="flex gap-2">
          <Input name="minPrice" type="number" min="0" defaultValue={minPrice} placeholder="Min" />
          <Input name="maxPrice" type="number" min="0" defaultValue={maxPrice} placeholder="Max" />
        </div>
      </div>

      <div className="flex items-end gap-2 md:col-span-5">
        <Button type="submit">Apply</Button>
        <Button type="button" variant="outline" asChild>
          <a href="/products">Reset</a>
        </Button>
      </div>
    </form>
  );
}
