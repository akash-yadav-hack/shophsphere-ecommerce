"use client";

import Image from "next/image";
import { useState } from "react";

import { ReviewForm } from "@/components/products/review-form";
import { cn } from "@/lib/utils";

type Review = {
  id: string;
  userName: string;
  rating: number;
  comment: string | null;
  imageUrl: string | null;
};

export function ProductTabs({
  description,
  reviews,
  slug,
  canReview,
}: {
  description: string;
  reviews: Review[];
  slug: string;
  canReview: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"details" | "size" | "reviews">("details");

  const tabs = [
    { id: "details" as const, label: "Details" },
    { id: "size" as const, label: "Size & Fit" },
    { id: "reviews" as const, label: `Reviews (${reviews.length})` },
  ];

  return (
    <div id="product-tabs" className="mt-7 border-t border-[#E5E0D8]">
      <div className="flex items-center gap-6 border-b border-[#E5E0D8]">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative py-3 text-[11px] uppercase tracking-[0.14em] transition-colors",
                active ? "font-medium text-[#141414]" : "text-[#6E6A65] hover:text-[#141414]",
              )}
            >
              {tab.label}
              {active ? <span className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#A68A64]" /> : null}
            </button>
          );
        })}
      </div>

      <div className="pt-4">
        {activeTab === "details" ? (
          <p className="text-xs leading-relaxed text-[#6E6A65] sm:text-sm">{description}</p>
        ) : null}

        {activeTab === "size" ? (
          <div className="space-y-2 text-xs leading-relaxed text-[#6E6A65] sm:text-sm">
            <p>Tailored for a clean, modern silhouette. Take your normal size for a relaxed editorial fit.</p>
            <p>Model is 6&apos;1&quot; (185 cm) and wears size M. Machine wash cold, lay flat to dry.</p>
          </div>
        ) : null}

        {activeTab === "reviews" ? (
          <div className="space-y-4">
            {reviews.length ? (
              <div className="max-h-48 space-y-3 overflow-y-auto pr-1">
                {reviews.map((r) => (
                  <div key={r.id} className="border-b border-[#E5E0D8] pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-[#141414]">{r.userName}</p>
                      <p className="text-[10px] uppercase tracking-[0.12em] text-[#A68A64]">{r.rating}/5 ★</p>
                    </div>
                    {r.comment ? <p className="mt-1 text-xs leading-relaxed text-[#6E6A65]">{r.comment}</p> : null}
                    {r.imageUrl ? (
                      <div className="relative mt-2 h-16 w-16 overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
                        <Image src={r.imageUrl} alt={`Review by ${r.userName}`} fill className="object-cover" sizes="64px" />
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6E6A65]">No reviews yet.</p>
            )}
            <ReviewForm slug={slug} canReview={canReview} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
