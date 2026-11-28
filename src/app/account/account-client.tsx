"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-store";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

type OrderPreview = { imageUrl: string | null; productName: string; slug: string } | null;
type AccountOrder = {
  id: string;
  status: string;
  total: string;
  createdAt: string;
  itemCount: number;
  preview: OrderPreview;
};
type WishlistItem = {
  productId: string;
  name: string;
  slug: string;
  price: string;
  imageUrl: string | null;
  stock: number;
};

type Props = {
  user: { name: string | null; email: string; createdAt: string | null };
  summary: { orders: number; wishlist: number; returns: number };
  orders: AccountOrder[];
  wishlist: WishlistItem[];
};

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Order History" },
  { id: "saved", label: "Saved Pieces" },
  { id: "settings", label: "Account Settings" },
] as const;

type TabId = (typeof tabs)[number]["id"];

function formatDate(value: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value));
}

function orderRef(id: string) {
  return `#SS-${id.slice(0, 6).toUpperCase()}`;
}

function padCount(value: number) {
  return String(value).padStart(2, "0");
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex border border-[#E5E0D8] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#141414]">
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function AccountClient({ user, summary, orders, wishlist }: Props) {
  const [active, setActive] = useState<TabId>("overview");
  const { addItem } = useCart();
  const [addingId, setAddingId] = useState<string | null>(null);

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);
  const savedPreview = useMemo(() => wishlist.slice(0, 3), [wishlist]);
  const memberSince = formatDate(user.createdAt);

  async function handleAddToBag(item: WishlistItem) {
    setAddingId(item.productId);
    try {
      await addItem({
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        price: Number(item.price),
        imageUrl: item.imageUrl,
        variantId: null,
        variantLabel: null,
        stock: Math.max(1, item.stock),
        quantity: 1,
      });
      toast.success("Added to bag");
    } catch {
      toast.error("Could not add to bag");
    } finally {
      setAddingId(null);
    }
  }

  function OrderCard({ order }: { order: AccountOrder }) {
    return (
      <div className="flex flex-col gap-5 border-b border-[#E5E0D8] py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-5">
          <div className="relative h-20 w-16 shrink-0 overflow-hidden border border-[#E5E0D8] bg-[#F8F6F2]">
            {order.preview?.imageUrl ? (
              <Image src={order.preview.imageUrl} alt={order.preview.productName} fill className="object-cover" sizes="64px" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-[0.12em] text-[#A68A64]">SS</div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#141414]">{orderRef(order.id)}</p>
            <p className="mt-2 text-sm text-[#6E6A65]">
              {formatDate(order.createdAt)} · {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
            </p>
            <p className="mt-1 truncate text-sm text-[#141414]">{order.preview?.productName ?? "Order"}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 sm:justify-end">
          <StatusBadge status={order.status} />
          <span className="text-sm text-[#141414]">{formatPrice(order.total)}</span>
          <div className="flex items-center gap-4">
            <Link href={`/orders/${order.id}`} className="text-[11px] uppercase tracking-[0.12em] text-[#141414] underline decoration-[#A68A64]/50 underline-offset-4 hover:text-[#A68A64]">
              View Details
            </Link>
            {order.preview ? (
              <Link href={`/products/${order.preview.slug}`} className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">
                Reorder
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const visibleWishlist = active === "saved" ? wishlist : savedPreview;

  return (
    <div className="grid gap-10 lg:grid-cols-[30%_1fr] lg:gap-12">
      <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
        <div className="bg-[#141414] p-8 text-[#F8F6F2]">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#A68A64]">Private Clientele</p>
          <h2 className="mt-5 font-heading text-4xl leading-tight text-[#F8F6F2]">Hello, {user.name?.split(" ")[0] ?? "there"}.</h2>
          <p className="mt-4 text-sm text-[#F8F6F2]/70">{user.email}</p>
          {memberSince ? <p className="mt-1 text-xs text-[#F8F6F2]/45">Member since {memberSince}</p> : null}
          <div className="mt-8 grid grid-cols-3 divide-x divide-[#F8F6F2]/15 border-t border-[#F8F6F2]/15 pt-6">
            <div className="pr-4">
              <p className="font-heading text-2xl text-[#F8F6F2]">{padCount(summary.orders)}</p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-[#F8F6F2]/55">Orders</p>
            </div>
            <div className="px-4">
              <p className="font-heading text-2xl text-[#F8F6F2]">{padCount(summary.wishlist)}</p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-[#F8F6F2]/55">Saved</p>
            </div>
            <div className="pl-4">
              <p className="font-heading text-2xl text-[#F8F6F2]">{padCount(summary.returns)}</p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-[#F8F6F2]/55">Returns</p>
            </div>
          </div>
        </div>

        <nav className="border border-[#E5E0D8] bg-white">
          {tabs.map((tab) => {
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                className={`flex w-full items-center border-b border-[#E5E0D8] px-5 py-4 text-left text-[11px] uppercase tracking-[0.12em] transition-colors last:border-b-0 ${
                  isActive ? "bg-[#F8F6F2] text-[#141414]" : "text-[#6E6A65] hover:text-[#141414]"
                }`}
              >
                <span className={`mr-4 h-5 w-px ${isActive ? "bg-[#A68A64]" : "bg-transparent"}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="min-w-0 space-y-14">
        {(active === "overview" || active === "orders") && (
          <section id="orders">
            <div className="mb-2 flex items-end justify-between gap-4 border-b border-[#E5E0D8] pb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Order History</p>
                <h3 className="mt-3 font-heading text-3xl text-[#141414]">Recent orders</h3>
              </div>
              <Link href="/orders" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">View all</Link>
            </div>
            {recentOrders.length ? (
              <div>{(active === "orders" ? orders : recentOrders).map((order) => <OrderCard key={order.id} order={order} />)}</div>
            ) : (
              <div className="border border-[#E5E0D8] bg-white p-10 text-center">
                <p className="text-sm text-[#6E6A65]">You haven&apos;t placed an order yet.</p>
                <Button asChild className="mt-6 bg-[#141414] text-white hover:bg-[#141414]/90"><Link href="/products">Explore the collection</Link></Button>
              </div>
            )}
          </section>
        )}

        {(active === "overview" || active === "saved") && (
          <section id="saved">
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-[#E5E0D8] pb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Wishlist</p>
                <h3 className="mt-3 font-heading text-3xl text-[#141414]">Saved Pieces</h3>
              </div>
              <Link href="/wishlist" className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">View wishlist</Link>
            </div>
            {visibleWishlist.length ? (
              <div className="grid gap-6 sm:grid-cols-3">
                {visibleWishlist.map((item) => (
                  <div key={item.productId} className="group">
                    <Link href={`/products/${item.slug}`} className="relative block aspect-[3/4] overflow-hidden border border-[#E5E0D8] bg-[#F8F6F2]">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" sizes="(max-width:640px) 100vw, 33vw" />
                      ) : null}
                    </Link>
                    <div className="mt-4 space-y-2">
                      <Link href={`/products/${item.slug}`} className="block text-sm text-[#141414] hover:text-[#A68A64]">{item.name}</Link>
                      <p className="text-sm text-[#6E6A65]">{formatPrice(item.price)}</p>
                      <button
                        type="button"
                        onClick={() => handleAddToBag(item)}
                        disabled={addingId === item.productId}
                        className="mt-1 w-full border border-[#E5E0D8] px-4 py-3 text-[11px] uppercase tracking-[0.12em] text-[#141414] transition-colors hover:border-[#141414] disabled:opacity-50"
                      >
                        {addingId === item.productId ? "Adding..." : "Add to Bag"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-[#E5E0D8] bg-white p-10 text-center">
                <p className="text-sm text-[#6E6A65]">No saved pieces yet.</p>
                <Button asChild className="mt-6 bg-[#141414] text-white hover:bg-[#141414]/90">
                  <Link href="/products">Explore the collection</Link>
                </Button>
              </div>
            )}
          </section>
        )}

        {(active === "overview" || active === "settings") && (
          <section id="settings">
            <div className="mb-6 border-b border-[#E5E0D8] pb-5">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Preferences</p>
              <h3 className="mt-3 font-heading text-3xl text-[#141414]">Account Settings</h3>
            </div>
            <div className="border border-[#E5E0D8] bg-white p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Password</p>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6E6A65]">Keep your account secure with a refreshed password.</p>
                </div>
                <Button asChild className="rounded-none bg-[#141414] px-6 text-[#F8F6F2] hover:bg-[#141414]/90">
                  <Link href="/forgot-password">Reset Password</Link>
                </Button>
              </div>
              <div className="mt-8 border-t border-[#E5E0D8] pt-6">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Profile</p>
                <p className="mt-3 text-sm text-[#141414]">{user.name}</p>
                <p className="mt-1 text-sm text-[#6E6A65]">{user.email}</p>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
