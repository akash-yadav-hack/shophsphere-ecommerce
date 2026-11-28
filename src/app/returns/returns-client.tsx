"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

type EligibleOrder = {
  id: string;
  status: string;
  total: string;
  createdAt: string;
};

export function ReturnsClient({
  orders,
  selectedOrderId,
}: {
  orders: EligibleOrder[];
  selectedOrderId: string;
}) {
  const router = useRouter();
  const [orderId, setOrderId] = useState(selectedOrderId || orders[0]?.id || "");
  const [type, setType] = useState<"cancel" | "return">("cancel");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const selected = orders.find((order) => order.id === orderId);
  const canCancel = selected?.status === "processing" || selected?.status === "shipped";
  const canReturn = selected?.status === "delivered";
  const effectiveType =
    type === "cancel" && !canCancel && canReturn
      ? "return"
      : type === "return" && !canReturn && canCancel
        ? "cancel"
        : type;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, type: effectiveType, reason }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        toast.error(data?.error ?? "Unable to submit your request");
        return;
      }
      toast.success(effectiveType === "cancel" ? "Cancellation requested" : "Return requested");
      setReason("");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <label className="block">
        <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Order</span>
        <select
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          className="w-full border-b border-[#E5E0D8] bg-transparent py-3 text-sm text-[#141414] outline-none focus:border-[#A68A64]"
        >
          {orders.map((order) => (
            <option key={order.id} value={order.id}>
              {order.id} · {order.status} · {formatPrice(order.total)}
            </option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend className="mb-3 text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Request type</legend>
        <div className="flex flex-wrap gap-3">
          <label className={`flex items-center gap-3 border px-5 py-3 text-sm ${effectiveType === "cancel" && canCancel ? "border-[#141414] text-[#141414]" : "border-[#E5E0D8] text-[#6E6A65]"}`}>
            <input type="radio" name="type" value="cancel" checked={effectiveType === "cancel"} disabled={!canCancel} onChange={() => setType("cancel")} />
            Cancel order
          </label>
          <label className={`flex items-center gap-3 border px-5 py-3 text-sm ${effectiveType === "return" && canReturn ? "border-[#141414] text-[#141414]" : "border-[#E5E0D8] text-[#6E6A65]"}`}>
            <input type="radio" name="type" value="return" checked={effectiveType === "return"} disabled={!canReturn} onChange={() => setType("return")} />
            Return delivery
          </label>
        </div>
        <p className="mt-3 text-xs text-[#6E6A65]">
          {selected?.status === "delivered"
            ? "This order has been delivered, so it is eligible for a return."
            : "Processing and shipped orders can be cancelled. Returns open after delivery."}
        </p>
      </fieldset>

      <label className="block">
        <span className="mb-2 block text-[11px] uppercase tracking-[0.12em] text-[#6E6A65]">Reason</span>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
          minLength={5}
          maxLength={500}
          rows={4}
          placeholder="Tell us what happened"
          className="w-full border border-[#E5E0D8] bg-transparent px-4 py-3 text-sm text-[#141414] outline-none transition placeholder:text-[#141414]/30 focus:border-[#A68A64]"
        />
      </label>

      <Button type="submit" disabled={loading || !orderId} className="w-full bg-[#141414] px-6 py-3.5 text-[11px] uppercase tracking-[0.12em] text-white transition hover:bg-[#141414]/90 disabled:opacity-40">
        {loading ? "Submitting..." : "Submit request"}
      </Button>
    </form>
  );
}
