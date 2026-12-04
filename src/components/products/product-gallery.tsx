"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

type GalleryImage = {
  id: string;
  url: string;
  alt: string | null;
};

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const displayImages = images.slice(0, 4);
  const activeImage = displayImages[activeIndex] ?? displayImages[0];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
      {displayImages.length > 0 ? (
        <div className="flex flex-row gap-2.5 sm:flex-col">
          {displayImages.map((img, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={active}
                className={cn(
                  "relative h-16 w-16 shrink-0 overflow-hidden border bg-[#EFEAE2] transition-all sm:h-20 sm:w-20",
                  active
                    ? "border-[#141414] ring-1 ring-[#A68A64]/40"
                    : "border-[#E5E0D8] opacity-75 hover:opacity-100",
                )}
              >
                <Image
                  src={img.url}
                  alt={img.alt ?? productName}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="relative aspect-[4/5] w-full flex-1 overflow-hidden border border-[#E5E0D8] bg-[#EFEAE2]">
        {activeImage ? (
          <Image
            src={activeImage.url}
            alt={activeImage.alt ?? productName}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        ) : null}
      </div>
    </div>
  );
}
