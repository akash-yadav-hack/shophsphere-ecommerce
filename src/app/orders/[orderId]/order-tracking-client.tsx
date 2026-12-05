"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Check, Copy, Download, Headphones, MapPin, PackageCheck, Printer, Truck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/format";

type OrderItem = {
  id: string;
  productName: string;
  imageUrl: string | null;
  variantLabel: string | null;
  quantity: number;
  unitPrice: string | number;
  lineTotal: string | number;
};

type HistoryItem = {
  id: string;
  status: string;
  note: string | null;
  createdAt: string;
};

type ReturnRequest = {
  id: string;
  type: string;
  reason: string;
  status: string;
  createdAt: string;
};

type OrderDetail = {
  id: string;
  status: string;
  paymentMethod: string;
  subtotal: string | number;
  deliveryFee: string | number;
  total: string | number;
  createdAt: string;
  shippingFullName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingLine2: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
};

const timelineSteps = [
  { key: "placed", label: "Order Placed", icon: Check },
  { key: "qc", label: "Atelier Quality Check & Packing", icon: PackageCheck },
  { key: "dispatched", label: "Dispatched via Priority Courier", icon: Truck },
  { key: "out", label: "Out for Delivery", icon: MapPin },
] as const;

function formatDate(value: string, options?: Intl.DateTimeFormatOptions) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", options ?? { dateStyle: "medium" }).format(date);
}

function formatDateTime(value: string) {
  return formatDate(value, { dateStyle: "medium", timeStyle: "short" });
}

function shortId(id: string) {
  if (id.length <= 12) return id;
  return `${id.slice(0, 8)}…${id.slice(-4)}`;
}

function paymentLabel(method: string) {
  const normalized = method.toLowerCase().replace(/[\s-]+/g, "_");
  if (normalized === "cod_mock" || normalized === "cod" || normalized.includes("cash_on_delivery")) {
    return "Cash on Delivery (COD)";
  }
  return method.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

function statusTone(status: string) {
  switch (status) {
    case "delivered":
      return "border-[#A67C52]/30 bg-[#A67C52]/10 text-[#7A5A3A]";
    case "cancelled":
      return "border-[#D8CFC2] bg-[#F3EEE8] text-[#6E6A63]";
    case "return_requested":
      return "border-[#D8CFC2] bg-[#FBF7F2] text-[#7A5A3A]";
    default:
      return "border-[#A67C52]/35 bg-[#F9F4EE] text-[#8A643F]";
  }
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    processing: "Processing",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
    return_requested: "Return requested",
  };
  return labels[status] ?? status.replace(/_/g, " ");
}

function estimateDelivery(createdAt: string) {
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return null;
  d.setDate(d.getDate() + 5);
  return d.toISOString();
}

function timelineState(orderStatus: string) {
  if (orderStatus === "cancelled" || orderStatus === "return_requested") {
    return { active: 0, cancelled: true as const };
  }
  if (orderStatus === "delivered") return { active: 3, cancelled: false as const };
  if (orderStatus === "shipped") return { active: 2, cancelled: false as const };
  return { active: 0, cancelled: false as const };
}

export function OrderTrackingClient({
  order,
  items,
  history,
  returnRequests,
}: {
  order: OrderDetail;
  items: OrderItem[];
  history: HistoryItem[];
  returnRequests: ReturnRequest[];
}) {
  const [showFullId, setShowFullId] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestType, setRequestType] = useState<"cancel" | "return">("cancel");
  const [reason, setReason] = useState("");
  const [isPending, startTransition] = useTransition();
  const [localRequests, setLocalRequests] = useState(returnRequests);
  const [localStatus, setLocalStatus] = useState(order.status);

  const canRequest = ["processing", "shipped", "delivered"].includes(localStatus);
  const eta = estimateDelivery(order.createdAt);
  const tState = timelineState(localStatus);
  const placedAt = history.find((h) => h.status === "processing")?.createdAt ?? order.createdAt;
  const placedNote =
    history.find((h) => h.status === "processing")?.note ??
    (paymentLabel(order.paymentMethod).includes("Cash on Delivery")
      ? "Order confirmed. Payment will be collected on delivery."
      : "Order confirmed and received.");

  const stepMeta = useMemo(() => {
    const shippedAt = history.find((h) => h.status === "shipped")?.createdAt;
    const deliveredAt = history.find((h) => h.status === "delivered")?.createdAt;
    return [
      { note: placedNote, time: placedAt },
      {
        note:
          localStatus === "cancelled"
            ? "This order was cancelled."
            : localStatus === "return_requested"
              ? "A return request has been recorded for this order."
              : "Your pieces are being carefully inspected and prepared.",
        time: localStatus === "processing" ? null : history[history.length - 1]?.createdAt ?? null,
      },
      { note: shippedAt ? "Handed to our priority courier partner." : "Awaiting dispatch confirmation.", time: shippedAt ?? null },
      { note: deliveredAt ? "Delivered with care." : "Scheduled after dispatch.", time: deliveredAt ?? null },
    ];
  }, [history, localStatus, placedAt, placedNote]);

  async function copyOrderId() {
    try {
      await navigator.clipboard.writeText(order.id);
      toast.success("Order ID copied");
    } catch {
      toast.error("Could not copy order ID");
    }
  }

  function openRequestModal() {
    const nextType = localStatus === "processing" ? "cancel" : "return";
    setRequestType(nextType);
    setReason("");
    setRequestOpen(true);
  }

  function submitRequest() {
    const trimmed = reason.trim();
    if (trimmed.length < 5) {
      toast.error("Please add a short reason (at least 5 characters).");
      return;
    }
    startTransition(async () => {
      try {
        const res = await fetch("/api/returns", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order.id, type: requestType, reason: trimmed }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Could not submit request");
        toast.success(requestType === "cancel" ? "Cancellation request submitted" : "Return request submitted");
        setRequestOpen(false);
        setReason("");
        // Optimistic local reflection; server remains source of truth on refresh.
        setLocalStatus("return_requested");
        setLocalRequests((prev) => [
          {
            id: `local-${Date.now()}`,
            type: requestType,
            reason: trimmed,
            status: "requested",
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not submit request");
      }
    });
  }

  function downloadInvoice() {
    const win = window.open("", "_blank", "noopener,noreferrer,width=900,height=900");
    if (!win) {
      toast.error("Please allow popups to download the invoice.");
      return;
    }
    const rows = items
      .map(
        (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E6E1D6;">
            <div style="font-weight:600;color:#181715;">${escapeHtml(item.productName)}</div>
            <div style="font-size:12px;color:#6E6A63;margin-top:4px;">${item.variantLabel ? escapeHtml(item.variantLabel) + " · " : ""}Qty ${item.quantity}</div>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #E6E1D6;text-align:right;color:#6E6A63;">${formatPrice(item.unitPrice)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #E6E1D6;text-align:right;color:#181715;font-weight:600;">${formatPrice(item.lineTotal)}</td>
        </tr>`,
      )
      .join("");
    win.document.write(`<!doctype html>
<html><head><meta charset="utf-8"/><title>Invoice ${escapeHtml(order.id)}</title>
<style>
  body{font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#F7F5F0;color:#181715;margin:0;padding:32px;}
  .card{max-width:820px;margin:0 auto;background:#fff;border:1px solid #E6E1D6;padding:32px;}
  .muted{color:#6E6A63}.serif{font-family:Georgia,"Times New Roman",serif}
  table{width:100%;border-collapse:collapse;margin-top:20px;font-size:14px}
  th{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#6E6A63;text-align:left;padding-bottom:10px;border-bottom:1px solid #E6E1D6}
  .totals{margin-top:20px;margin-left:auto;max-width:280px;font-size:14px}
  .totals div{display:flex;justify-content:space-between;padding:6px 0}
  .total{border-top:1px solid #E6E1D6;margin-top:8px;padding-top:10px;font-weight:700}
  @media print{body{background:#fff;padding:0}.card{border:0;padding:0}}
</style></head>
<body>
  <div class="card">
    <div style="display:flex;justify-content:space-between;gap:24px;align-items:flex-start;border-bottom:1px solid #E6E1D6;padding-bottom:20px;">
      <div>
        <div style="font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#A67C52;">ShopSphere</div>
        <h1 class="serif" style="margin:10px 0 6px;font-size:40px;line-height:1;font-weight:500;">Invoice</h1>
        <div class="muted" style="font-size:13px;">Order ${escapeHtml(order.id)}</div>
      </div>
      <div style="text-align:right;font-size:13px;color:#6E6A63;">
        <div>Placed ${formatDate(order.createdAt, { dateStyle: "long" })}</div>
        <div style="margin-top:6px;">${escapeHtml(paymentLabel(order.paymentMethod))}</div>
        <div style="margin-top:6px;color:#181715;">${escapeHtml(statusLabel(localStatus))}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:22px;font-size:13px;line-height:1.7;">
      <div><div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#A67C52;margin-bottom:8px;">Billed / Delivered To</div>
      <div style="color:#181715;font-weight:600;">${escapeHtml(order.shippingFullName)}</div>
      <div class="muted">${escapeHtml(order.shippingLine1)}${order.shippingLine2 ? ", " + escapeHtml(order.shippingLine2) : ""}<br/>${escapeHtml(order.shippingCity)}, ${escapeHtml(order.shippingState)} ${escapeHtml(order.shippingPostalCode)}<br/>${escapeHtml(order.shippingCountry)}<br/>${escapeHtml(order.shippingPhone)}</div></div>
      <div><div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#A67C52;margin-bottom:8px;">Order Summary</div>
      <div class="muted">Items: ${items.length}<br/>Estimated delivery: ${eta ? formatDate(eta, { dateStyle: "long" }) : "To be confirmed"}</div></div>
    </div>
    <table>
      <thead><tr><th>Item</th><th style="text-align:right;">Unit</th><th style="text-align:right;">Total</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals">
      <div><span class="muted">Subtotal</span><span>${formatPrice(order.subtotal)}</span></div>
      <div><span class="muted">Delivery</span><span>${Number(order.deliveryFee) === 0 ? "Complimentary / ₹0" : formatPrice(order.deliveryFee)}</span></div>
      <div class="total"><span>Total</span><span>${formatPrice(order.total)}</span></div>
    </div>
    <p class="muted" style="margin-top:28px;font-size:12px;line-height:1.7;">Thank you for shopping with ShopSphere. For assistance, contact support@shopsphere.dev.</p>
  </div>
  <script>window.onload=()=>{window.print();};</script>
</body></html>`);
    win.document.close();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#E6E1D6] pb-5 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <Link href="/orders" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#6E6A63] transition-colors hover:text-[#181715]">
            <span aria-hidden="true">←</span> All Orders
          </Link>
          <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-[#A67C52]">Order Tracking</p>
          <h1 className="mt-3 font-heading text-4xl font-medium leading-[0.95] tracking-tight text-[#181715] sm:text-5xl">Your Order</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6E6A63] sm:text-[15px]">
            Follow its journey from placement to delivery.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            variant="outline"
            onClick={() => setInvoiceOpen(true)}
            className="h-11 border-[#D8D1C4] bg-transparent px-5 text-[11px] uppercase tracking-[0.14em] text-[#181715] hover:bg-[#181715] hover:text-[#F7F5F0]"
          >
            <Download className="mr-2 h-4 w-4" />
            Download Invoice
          </Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.95fr)] xl:gap-6">
        <div className="space-y-5">
          <section className="border border-[#E6E1D6] bg-[#FFFFFF] p-5 shadow-[0_1px_0_rgba(24,23,21,0.02)] sm:p-6">
            <div className="flex flex-col gap-4 border-b border-[#E6E1D6] pb-4 sm:pb-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">Order Reference</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
                  <p className="max-w-full break-all font-mono text-[13px] tracking-[0.01em] text-[#181715] sm:text-sm">
                    {showFullId ? order.id : shortId(order.id)}
                  </p>
                  <button
                    type="button"
                    onClick={() => void copyOrderId()}
                    className="inline-flex h-8 items-center gap-1.5 border border-[#E6E1D6] px-2.5 text-[10px] uppercase tracking-[0.12em] text-[#6E6A63] transition-colors hover:border-[#A67C52] hover:text-[#181715]"
                    aria-label="Copy order ID"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFullId((v) => !v)}
                    className="inline-flex h-8 items-center border border-transparent px-1 text-[10px] uppercase tracking-[0.12em] text-[#A67C52] underline decoration-[#A67C52]/40 underline-offset-4 hover:decoration-[#A67C52]"
                  >
                    {showFullId ? "Show short ID" : "Show full ID"}
                  </button>
                </div>
                <p className="mt-3 text-xs text-[#6E6A63]">Placed {formatDate(order.createdAt, { dateStyle: "long" })}</p>
              </div>

              <div className="flex flex-wrap items-start gap-3 lg:justify-end">
                <span className={`inline-flex items-center border px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] ${statusTone(localStatus)}`}>
                  {statusLabel(localStatus)}
                </span>
                <span className="inline-flex items-center border border-[#E6E1D6] bg-[#FCFAF7] px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-[#6E6A63]">
                  {paymentLabel(order.paymentMethod)}
                </span>
              </div>
            </div>

            <div className="mt-5 sm:mt-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">Your Selection</p>
                  <h2 className="mt-2 font-heading text-3xl font-medium tracking-tight text-[#181715]">Items in this order</h2>
                </div>
                <p className="text-xs tabular-nums text-[#6E6A63]">{items.length} {items.length === 1 ? "item" : "items"}</p>
              </div>

              <div className="mt-4 divide-y divide-[#E6E1D6] border-y border-[#E6E1D6]">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 py-4 sm:gap-5">
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden border border-[#E6E1D6] bg-[#F3EEE8] sm:h-28 sm:w-24">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" sizes="112px" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <div className="min-w-0">
                          <p className="font-heading text-[1.65rem] leading-tight text-[#181715]">{item.productName}</p>
                          <p className="mt-1.5 text-[11px] uppercase tracking-[0.12em] text-[#6E6A63]">
                            {item.variantLabel ? item.variantLabel : "Standard selection"}
                          </p>
                          <p className="mt-2 text-sm tabular-nums text-[#6E6A63]">
                            Qty {item.quantity} <span className="mx-1 text-[#A67C52]">·</span> {formatPrice(item.unitPrice)} each
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-medium tabular-nums text-[#181715] sm:text-right">
                          {formatPrice(item.lineTotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="ml-auto mt-4 max-w-sm space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-6 text-[#6E6A63]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#181715]">{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between gap-6 text-[#6E6A63]">
                  <span>Delivery</span>
                  <span className="tabular-nums text-[#181715]">
                    {Number(order.deliveryFee) === 0 ? "Complimentary / ₹0" : formatPrice(order.deliveryFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-6 border-t border-[#E6E1D6] pt-4 text-[#181715]">
                  <span className="text-[11px] uppercase tracking-[0.16em]">Total</span>
                  <span className="text-base font-semibold tabular-nums">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </section>

          {localRequests.length > 0 ? (
            <section className="border border-[#E6E1D6] bg-[#FFFFFF] p-5 sm:p-6">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">Requests</p>
              <h2 className="mt-2 font-heading text-3xl font-medium text-[#181715]">Return & cancellation requests</h2>
              <div className="mt-4 divide-y divide-[#E6E1D6]">
                {localRequests.map((request) => (
                  <div key={request.id} className="py-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="capitalize text-[#181715]">{request.type}</span>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#A67C52]">{request.status}</span>
                    </div>
                    <p className="mt-2 leading-relaxed text-[#6E6A63]">{request.reason}</p>
                    <p className="mt-2 text-xs tabular-nums text-[#6E6A63]">{formatDateTime(request.createdAt)}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <div className="space-y-5">
          <section className="border border-[#E6E1D6] bg-[#FFFFFF] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">White-Glove Tracking</p>
                <h2 className="mt-2 font-heading text-3xl font-medium text-[#181715]">Journey of your order</h2>
              </div>
            </div>

            <div className="mt-4 border border-[#E6E1D6] bg-[#F7F5F0] px-4 py-3.5 sm:px-5">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#6E6A63]">Estimated delivery</p>
              <p className="mt-1.5 font-heading text-2xl text-[#181715]">
                {eta ? formatDate(eta, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "To be confirmed"}
              </p>
              <p className="mt-1 text-xs text-[#6E6A63]">Priority handling with careful, considered packaging.</p>
            </div>

            <ol className="mt-5 space-y-0">
              {timelineSteps.map((step, index) => {
                const done = !tState.cancelled && index <= tState.active;
                const current = !tState.cancelled && index === tState.active;
                const isLast = index === timelineSteps.length - 1;
                const meta = stepMeta[index];
                const Icon = step.icon;
                return (
                  <li key={step.key} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 sm:gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full border ${
                          done
                            ? "border-[#A67C52] bg-[#A67C52] text-white"
                            : "border-[#D8D1C4] bg-[#FCFAF7] text-[#8A847B]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {!isLast ? <span className={`mt-2 h-full min-h-8 w-px ${done && index < tState.active ? "bg-[#A67C52]" : "bg-[#E6E1D6]"}`} /> : null}
                    </div>
                    <div className={`pb-4 ${isLast ? "pb-0" : ""}`}>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className={`text-sm ${done ? "text-[#181715]" : "text-[#8A847B]"}`}>{step.label}</p>
                        {current ? <span className="text-[10px] uppercase tracking-[0.14em] text-[#A67C52]">Current</span> : null}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#6E6A63]">{meta.note}</p>
                      {meta.time ? <p className="mt-1.5 text-[11px] tabular-nums tracking-[0.02em] text-[#8A847B]">{formatDateTime(meta.time)}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ol>

            {tState.cancelled ? (
              <p className="mt-6 border border-[#E6E1D6] bg-[#F7F5F0] px-4 py-3 text-xs leading-relaxed text-[#6E6A63]">
                Tracking is paused because this order is marked as {statusLabel(localStatus).toLowerCase()}.
              </p>
            ) : null}
          </section>

          <section className="border border-[#E6E1D6] bg-[#FFFFFF] p-5 sm:p-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">Delivery Details</p>
            <h2 className="mt-2 font-heading text-3xl font-medium text-[#181715]">Your delivery address</h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#6E6A63]">
              <p className="text-[#181715]">{order.shippingFullName}</p>
              <p>
                {order.shippingLine1}
                {order.shippingLine2 ? <>, {order.shippingLine2}</> : null}
                <br />
                {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}
                <br />
                {order.shippingCountry}
              </p>
              <p>
                Phone <span className="ml-2 tabular-nums text-[#181715]">{order.shippingPhone}</span>
              </p>
            </div>

            <div className="mt-6 grid gap-3">
              <button
                type="button"
                onClick={() => setSupportOpen(true)}
                className="inline-flex items-center justify-center gap-2 border border-[#D8D1C4] px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-[#181715] transition-colors hover:bg-[#F7F5F0]"
              >
                <Headphones className="h-4 w-4 text-[#A67C52]" />
                Need Assistance?
              </button>
              {canRequest ? (
                <button
                  type="button"
                  onClick={openRequestModal}
                  className="inline-flex items-center justify-center border border-[#181715] bg-[#181715] px-4 py-3 text-[11px] uppercase tracking-[0.14em] text-[#F7F5F0] transition-colors hover:bg-[#2A2826]"
                >
                  Cancel or Return Order
                </button>
              ) : (
                <p className="border border-[#E6E1D6] bg-[#F7F5F0] px-4 py-3 text-xs leading-relaxed text-[#6E6A63]">
                  This order is no longer eligible for a new cancellation or return request from this page.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      <Dialog open={invoiceOpen} onOpenChange={setInvoiceOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-[#E6E1D6] bg-[#F7F5F0] p-0 text-[#181715] sm:max-w-3xl">
          <div className="border-b border-[#E6E1D6] bg-[#FFFFFF] px-6 py-6 sm:px-8">
            <DialogHeader className="gap-2 text-left">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">Invoice</p>
              <DialogTitle className="font-heading text-4xl font-medium tracking-tight text-[#181715]">ShopSphere</DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-[#6E6A63]">
                A refined summary of your purchase. You can print or save this invoice as a PDF.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="space-y-6 px-6 py-6 sm:px-8">
            <div className="grid gap-6 border border-[#E6E1D6] bg-[#FFFFFF] p-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#A67C52]">Order</p>
                <p className="mt-2 break-all font-mono text-xs text-[#181715]">{order.id}</p>
                <p className="mt-2 text-sm text-[#6E6A63]">Placed {formatDate(order.createdAt, { dateStyle: "long" })}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#A67C52]">Payment</p>
                <p className="mt-2 text-sm text-[#181715]">{paymentLabel(order.paymentMethod)}</p>
                <p className="mt-2 text-sm text-[#6E6A63]">{statusLabel(localStatus)}</p>
              </div>
            </div>
            <div className="border border-[#E6E1D6] bg-[#FFFFFF] p-5">
              <div className="divide-y divide-[#E6E1D6]">
                {items.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-4 py-3 text-sm first:pt-0 last:pb-0">
                    <div>
                      <p className="text-[#181715]">{item.productName}</p>
                      <p className="mt-1 text-xs tabular-nums text-[#6E6A63]">Qty {item.quantity} × {formatPrice(item.unitPrice)}</p>
                    </div>
                    <p className="tabular-nums text-[#181715]">{formatPrice(item.lineTotal)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 ml-auto max-w-xs space-y-2 border-t border-[#E6E1D6] pt-4 text-sm">
                <div className="flex justify-between gap-4"><span className="text-[#6E6A63]">Subtotal</span><span className="tabular-nums">{formatPrice(order.subtotal)}</span></div>
                <div className="flex justify-between gap-4"><span className="text-[#6E6A63]">Delivery</span><span className="tabular-nums">{Number(order.deliveryFee) === 0 ? "Complimentary / ₹0" : formatPrice(order.deliveryFee)}</span></div>
                <div className="flex justify-between gap-4 border-t border-[#E6E1D6] pt-3 font-semibold"><span>Total</span><span className="tabular-nums">{formatPrice(order.total)}</span></div>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setInvoiceOpen(false)} className="border-[#D8D1C4] bg-transparent text-[#181715] hover:bg-[#FFFFFF]">
                Close
              </Button>
              <Button onClick={downloadInvoice} className="bg-[#181715] text-[#F7F5F0] hover:bg-[#2A2826]">
                <Printer className="mr-2 h-4 w-4" />
                Print / Save PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={supportOpen} onOpenChange={setSupportOpen}>
        <DialogContent className="border-[#E6E1D6] bg-[#FCFAF7] text-[#181715] sm:max-w-lg">
          <DialogHeader className="text-left">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">Concierge</p>
            <DialogTitle className="font-heading text-3xl font-medium text-[#181715]">Need assistance?</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-[#6E6A63]">
              Our team is here to help with delivery updates, order changes, and returns.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 border border-[#E6E1D6] bg-[#FFFFFF] p-5 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#A67C52]">Email</p>
              <a href="mailto:support@shopsphere.dev" className="mt-2 inline-block text-[#181715] underline decoration-[#D8D1C4] underline-offset-4 hover:decoration-[#A67C52]">
                support@shopsphere.dev
              </a>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#A67C52]">Order reference</p>
              <p className="mt-2 break-all font-mono text-xs text-[#6E6A63]">{order.id}</p>
            </div>
            <p className="text-xs leading-relaxed text-[#6E6A63]">
              For the fastest help, include your order reference and the item name in your message.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setSupportOpen(false)} className="border-[#D8D1C4] bg-transparent hover:bg-[#FFFFFF]">Close</Button>
            <Button asChild className="bg-[#181715] text-[#F7F5F0] hover:bg-[#2A2826]">
              <a href={`mailto:support@shopsphere.dev?subject=${encodeURIComponent(`Order assistance: ${order.id}`)}`}>Email Concierge</a>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
        <DialogContent className="border-[#E6E1D6] bg-[#FCFAF7] text-[#181715] sm:max-w-lg">
          <DialogHeader className="text-left">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#A67C52]">Order Request</p>
            <DialogTitle className="font-heading text-3xl font-medium text-[#181715]">
              {requestType === "cancel" ? "Cancel this order" : "Request a return"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-[#6E6A63]">
              {requestType === "cancel"
                ? "If your order has not entered dispatch, we’ll do our best to cancel it promptly."
                : "Tell us why you’d like to return this order. Our team will review your request."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="border border-[#E6E1D6] bg-[#FFFFFF] p-4">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#A67C52]">Reason</p>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder={requestType === "cancel" ? "Please share why you’re cancelling..." : "Please share why you’d like to return this order..."}
                className="mt-3 w-full resize-y border border-[#E6E1D6] bg-[#FCFAF7] px-3 py-3 text-sm text-[#181715] outline-none placeholder:text-[#9A948B] focus:border-[#A67C52]"
              />
              <p className="mt-2 text-[11px] tabular-nums text-[#8A847B]">{reason.trim().length}/500 (minimum 5 characters)</p>
            </div>
            <p className="text-xs leading-relaxed text-[#6E6A63]">
              By submitting, you confirm this request is for order <span className="font-mono text-[#181715]">{shortId(order.id)}</span>.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setRequestOpen(false)} disabled={isPending} className="border-[#D8D1C4] bg-transparent hover:bg-[#FFFFFF]">
              Keep Order
            </Button>
            <Button onClick={submitRequest} disabled={isPending} className="bg-[#181715] text-[#F7F5F0] hover:bg-[#2A2826]">
              {isPending ? "Submitting..." : requestType === "cancel" ? "Confirm Cancellation" : "Submit Return Request"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
