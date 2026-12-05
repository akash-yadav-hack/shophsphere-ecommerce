"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { authClient } from "@/lib/auth-client";

export type CartItem = {
  key: string;
  id?: string; // DB cart_items.id when logged in
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
  variantId: string | null;
  variantLabel: string | null;
  quantity: number;
  stock: number;
};

type AddCartItemInput = Omit<CartItem, "key" | "quantity" | "id"> & { quantity?: number };

type CartContextValue = {
  items: CartItem[];
  isReady: boolean;
  addItem: (item: AddCartItemInput) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  updateQuantity: (key: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  itemCount: number;
  subtotal: number;
};

const STORAGE_KEY = "shopsphere-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

function makeKey(productId: string, variantId: string | null) {
  return `${productId}:${variantId ?? "default"}`;
}

function normalizeLocalItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const i = item as Partial<CartItem>;
    if (
      typeof i.productId !== "string" ||
      typeof i.slug !== "string" ||
      typeof i.name !== "string" ||
      typeof i.price !== "number" ||
      typeof i.stock !== "number"
    ) {
      return [];
    }
    const variantId = typeof i.variantId === "string" ? i.variantId : null;
    const quantity = Math.max(1, Math.min(Number(i.quantity) || 1, Math.max(1, i.stock)));
    return [
      {
        key: typeof i.key === "string" ? i.key : makeKey(i.productId, variantId),
        productId: i.productId,
        slug: i.slug,
        name: i.name,
        price: i.price,
        imageUrl: typeof i.imageUrl === "string" ? i.imageUrl : null,
        variantId,
        variantLabel: typeof i.variantLabel === "string" ? i.variantLabel : null,
        quantity,
        stock: Math.max(1, i.stock),
      },
    ];
  });
}

function fromServerItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const i = item as Partial<CartItem> & { id?: unknown };
    if (
      typeof i.id !== "string" ||
      typeof i.productId !== "string" ||
      typeof i.slug !== "string" ||
      typeof i.name !== "string" ||
      typeof i.price !== "number" ||
      typeof i.stock !== "number"
    ) {
      return [];
    }
    const variantId = typeof i.variantId === "string" ? i.variantId : null;
    return [
      {
        key: makeKey(i.productId, variantId),
        id: i.id,
        productId: i.productId,
        slug: i.slug,
        name: i.name,
        price: i.price,
        imageUrl: typeof i.imageUrl === "string" ? i.imageUrl : null,
        variantId,
        variantLabel: typeof i.variantLabel === "string" ? i.variantLabel : null,
        quantity: Math.max(1, Math.min(Number(i.quantity) || 1, Math.max(1, i.stock))),
        stock: Math.max(1, i.stock),
      },
    ];
  });
}

function CartSessionBridge({
  isReady,
  setItems,
  userIdRef,
}: {
  isReady: boolean;
  setItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  userIdRef: React.MutableRefObject<string | null>;
}) {
  const { data: session, isPending } = authClient.useSession();
  const syncedUserRef = useRef<string | null>(null);
  const userId = session?.user?.id ?? null;

  useEffect(() => {
    userIdRef.current = userId;
  }, [userId, userIdRef]);

  useEffect(() => {
    if (!isReady || isPending) return;
    if (!userId) {
      syncedUserRef.current = null;
      return;
    }
    if (syncedUserRef.current === userId) return;
    syncedUserRef.current = userId;

    const sync = async () => {
      try {
        const localRaw = localStorage.getItem(STORAGE_KEY);
        const localItems = localRaw ? normalizeLocalItems(JSON.parse(localRaw)) : [];
        if (localItems.length) {
          await fetch("/api/cart/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: localItems.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
            }),
          });
          localStorage.removeItem(STORAGE_KEY);
        }
        const res = await fetch("/api/cart", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setItems(fromServerItems(data.items));
        }
      } catch (error) {
        console.error("Cart sync failed", error);
      }
    };
    void sync();
  }, [isReady, isPending, userId, setItems]);

  return null;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isReady, setIsReady] = useState(false);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate client cart after mount to avoid SSR mismatch
      if (raw) setItems(normalizeLocalItems(JSON.parse(raw)));
    } catch {
      // ignore corrupted storage
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!isReady || userIdRef.current) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        items.map((item) => {
          const { id: _dbId, ...rest } = item;
          void _dbId;
          return rest;
        }),
      ),
    );
  }, [items, isReady]);

  const refreshServerCart = useCallback(async () => {
    const res = await fetch("/api/cart", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch cart");
    const data = await res.json();
    setItems(fromServerItems(data.items));
  }, []);

  const addItem = useCallback(
    async (input: AddCartItemInput) => {
      const quantity = Math.max(1, Math.min(input.quantity ?? 1, Math.max(1, input.stock)));
      if (userIdRef.current) {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: input.productId, variantId: input.variantId, quantity }),
        });
        if (!res.ok) throw new Error("Failed to add to cart");
        const data = await res.json();
        setItems(fromServerItems(data.items));
        return;
      }

      const key = makeKey(input.productId, input.variantId);
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.max(1, Math.min(i.quantity + quantity, i.stock)) } : i,
          );
        }
        return [...prev, { ...input, key, quantity, stock: Math.max(1, input.stock) }];
      });
    },
    [],
  );

  const removeItem = useCallback(async (key: string) => {
    let snapshot: CartItem[] = [];
    let removed = false;
    setItems((prev) => {
      snapshot = prev;
      const next = prev.filter((i) => i.key !== key);
      removed = next.length !== prev.length;
      return next;
    });
    if (!removed) return;

    const item = snapshot.find((i) => i.key === key);
    if (userIdRef.current && item?.id) {
      try {
        const res = await fetch(`/api/cart/items/${item.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to remove cart item");
        const data = await res.json();
        setItems(fromServerItems(data.items));
      } catch (error) {
        setItems(snapshot);
        throw error;
      }
    }
  }, []);

  const updateQuantity = useCallback(async (key: string, quantity: number) => {
    let snapshot: CartItem[] = [];
    let changed = false;
    setItems((prev) => {
      snapshot = prev;
      const next = prev.flatMap((i) => {
        if (i.key !== key) return [i];
        const nextQty = Math.floor(quantity);
        if (nextQty <= 0) return [];
        const clamped = Math.min(nextQty, i.stock);
        if (clamped !== i.quantity) changed = true;
        return [{ ...i, quantity: clamped }];
      });
      if (next.length !== prev.length) changed = true;
      return changed ? next : prev;
    });
    if (!changed) return;

    const item = snapshot.find((i) => i.key === key);
    if (userIdRef.current && item?.id) {
      try {
        const res = await fetch(`/api/cart/items/${item.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: Math.floor(quantity) }),
        });
        if (!res.ok) throw new Error("Failed to update cart item");
        const data = await res.json();
        setItems(fromServerItems(data.items));
      } catch (error) {
        setItems(snapshot);
        throw error;
      }
    }
  }, []);

  const clearCart = useCallback(async () => {
    if (userIdRef.current) {
      // simple clear: remove each item; small MVP cart
      const current = items;
      await Promise.all(current.filter((i) => i.id).map((i) => fetch(`/api/cart/items/${i.id}`, { method: "DELETE" })));
      await refreshServerCart().catch(() => setItems([]));
      return;
    }
    setItems([]);
  }, [items, refreshServerCart]);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);

  const value = useMemo(
    () => ({ items, isReady, addItem, removeItem, updateQuantity, clearCart, itemCount, subtotal }),
    [items, isReady, addItem, removeItem, updateQuantity, clearCart, itemCount, subtotal],
  );

  return (
    <CartContext.Provider value={value}>
      <Suspense fallback={null}>
        <CartSessionBridge isReady={isReady} setItems={setItems} userIdRef={userIdRef} />
      </Suspense>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
