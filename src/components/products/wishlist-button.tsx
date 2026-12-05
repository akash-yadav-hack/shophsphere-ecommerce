"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function WishlistButton({ productId }: { productId: string }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!session?.user) return;
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) {
          setActive((data.items ?? []).some((i: { productId: string }) => i.productId === productId));
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session?.user, productId]);

  async function toggle() {
    if (isPending) return;
    if (!session?.user) {
      router.push("/sign-in");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(active ? `/api/wishlist/${productId}` : "/api/wishlist", {
        method: active ? "DELETE" : "POST",
        headers: active ? undefined : { "Content-Type": "application/json" },
        body: active ? undefined : JSON.stringify({ productId }),
      });
      if (!res.ok) throw new Error("Request failed");
      setActive(!active);
      toast.success(active ? "Removed from wishlist" : "Added to wishlist");
      router.refresh();
    } catch {
      toast.error("Could not update wishlist");
    } finally {
      setLoading(false);
    }
  }

  const isActive = Boolean(session?.user) && active;

  return (
    <Button variant={isActive ? "default" : "outline"} onClick={toggle} disabled={loading} className={`h-11 w-full sm:w-auto ${isActive ? "bg-[#141414] text-white" : "border-[#E5E0D8] text-[#141414] hover:border-[#141414]"}`}>
      <Heart className={`mr-2 h-4 w-4 ${isActive ? "fill-current" : ""}`} />
      {isActive ? "Wishlisted" : "Add to Wishlist"}
    </Button>
  );
}
