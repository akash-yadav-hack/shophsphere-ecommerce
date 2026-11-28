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

type Address = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

type Props = {
  user: { name: string | null; email: string; createdAt: string | null };
  summary: { orders: number; wishlist: number; returns: number };
  orders: AccountOrder[];
  wishlist: WishlistItem[];
  addresses: Address[];
};

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Order History" },
  { id: "saved", label: "Saved Pieces" },
  { id: "addresses", label: "Addresses" },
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

const emptyAddress = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

export function AccountClient({ user, summary, orders, wishlist, addresses: initialAddresses }: Props) {
  const [active, setActive] = useState<TabId>("overview");
  const { addItem } = useCart();
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addresses, setAddresses] = useState(initialAddresses);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingAddress, setSavingAddress] = useState(false);
  const [profileName, setProfileName] = useState(user.name ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);
  const savedPreview = useMemo(() => wishlist.slice(0, 3), [wishlist]);
  const memberSince = formatDate(user.createdAt);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Could not update profile");
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSavingProfile(false);
    }
  }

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

  async function saveAddress(e: React.FormEvent) {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const url = editingId ? `/api/addresses/${editingId}` : "/api/addresses";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressForm),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Could not save address");
      setAddresses((prev) => {
        const next = editingId ? prev.map((a) => (a.id === editingId ? data.item : a)) : [data.item, ...prev];
        if (data.item.isDefault) return next.map((a) => ({ ...a, isDefault: a.id === data.item.id }));
        return next;
      });
      setAddressForm(emptyAddress);
      setEditingId(null);
      toast.success(editingId ? "Address updated" : "Address added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save address");
    } finally {
      setSavingAddress(false);
    }
  }

  async function removeAddress(id: string) {
    try {
      const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setAddressForm(emptyAddress);
      }
      toast.success("Address removed");
    } catch {
      toast.error("Could not remove address");
    }
  }

  function startEdit(address: Address) {
    setEditingId(address.id);
    setAddressForm({
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2 ?? "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    });
    setActive("addresses");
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

        {(active === "overview" || active === "addresses") && (
          <section id="addresses">
            <div className="mb-6 border-b border-[#E5E0D8] pb-5">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Address Book</p>
              <h3 className="mt-3 font-heading text-3xl text-[#141414]">Saved Addresses</h3>
            </div>
            <div className="grid gap-8 xl:grid-cols-[1fr_1fr]">
              <div className="space-y-4">
                {addresses.length ? addresses.map((a) => (
                  <div key={a.id} className="border border-[#E5E0D8] bg-white p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-[#141414]">{a.fullName}</p>
                        <p className="mt-1 text-sm text-[#6E6A65]">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
                        <p className="text-sm text-[#6E6A65]">{a.city}, {a.state} {a.postalCode}</p>
                        <p className="text-sm text-[#6E6A65]">{a.country} · {a.phone}</p>
                      </div>
                      {a.isDefault ? <span className="border border-[#A68A64]/40 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-[#A68A64]">Default</span> : null}
                    </div>
                    <div className="mt-4 flex gap-4">
                      <button type="button" onClick={() => startEdit(a)} className="text-[11px] uppercase tracking-[0.12em] text-[#141414] underline decoration-[#A68A64]/40 underline-offset-4">Edit</button>
                      <button type="button" onClick={() => void removeAddress(a.id)} className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65] hover:text-[#141414]">Remove</button>
                    </div>
                  </div>
                )) : <div className="border border-[#E5E0D8] bg-white p-8 text-sm text-[#6E6A65]">No saved addresses yet.</div>}
              </div>

              <form onSubmit={saveAddress} className="border border-[#E5E0D8] bg-white p-6">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">{editingId ? "Edit address" : "Add address"}</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64] sm:col-span-2" placeholder="Full name" value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} required />
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64]" placeholder="Phone" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} required />
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64]" placeholder="Postal code" value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} required />
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64] sm:col-span-2" placeholder="Address line 1" value={addressForm.line1} onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })} required />
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64] sm:col-span-2" placeholder="Address line 2 (optional)" value={addressForm.line2} onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })} />
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64]" placeholder="City" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} required />
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64]" placeholder="State" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} required />
                  <input className="border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64] sm:col-span-2" placeholder="Country" value={addressForm.country} onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })} required />
                </div>
                <label className="mt-5 flex items-center gap-2 text-sm text-[#6E6A65]">
                  <input type="checkbox" className="accent-[#A68A64]" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} />
                  Set as default address
                </label>
                <div className="mt-6 flex gap-3">
                  <Button type="submit" disabled={savingAddress} className="rounded-none bg-[#141414] px-6 text-[#F8F6F2] hover:bg-[#141414]/90">{savingAddress ? "Saving..." : editingId ? "Update" : "Save Address"}</Button>
                  {editingId ? <Button type="button" variant="outline" className="rounded-none border-[#E5E0D8]" onClick={() => { setEditingId(null); setAddressForm(emptyAddress); }}>Cancel</Button> : null}
                </div>
              </form>
            </div>
          </section>
        )}

        {(active === "overview" || active === "settings") && (
          <section id="settings">
            <div className="mb-6 border-b border-[#E5E0D8] pb-5">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#A68A64]">Preferences</p>
              <h3 className="mt-3 font-heading text-3xl text-[#141414]">Account Settings</h3>
            </div>
            <div className="grid gap-8 lg:grid-cols-2">
              <form onSubmit={saveProfile} className="border border-[#E5E0D8] bg-white p-8">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Profile</p>
                <div className="mt-5 space-y-4">
                  <input className="w-full border-b border-[#141414]/20 bg-transparent py-2 text-sm outline-none focus:border-[#A68A64]" value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Full name" required minLength={2} />
                  <input className="w-full border-b border-[#E5E0D8] bg-transparent py-2 text-sm text-[#6E6A65] outline-none" value={user.email} disabled />
                </div>
                <Button type="submit" disabled={savingProfile} className="mt-6 rounded-none bg-[#141414] px-6 text-[#F8F6F2] hover:bg-[#141414]/90">{savingProfile ? "Saving..." : "Save Profile"}</Button>
              </form>
              <div className="border border-[#E5E0D8] bg-white p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Password</p>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6E6A65]">Password changes use Better Auth’s secure reset flow. We’ll email you a reset link.</p>
                  </div>
                  <Button asChild className="rounded-none bg-[#141414] px-6 text-[#F8F6F2] hover:bg-[#141414]/90">
                    <Link href="/forgot-password">Reset Password</Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
