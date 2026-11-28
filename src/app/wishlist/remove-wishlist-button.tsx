"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function RemoveWishlistButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function remove() {
    setLoading(true);
    try {
      const res = await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Removed from wishlist");
      router.refresh();
    } catch {
      toast.error("Could not remove item");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={remove} disabled={loading} aria-label="Remove from wishlist" className="border-[#E5E0D8] text-[#141414] hover:border-[#141414]">
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
