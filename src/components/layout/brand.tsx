import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

const LOGO_SRC = "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/shopsphere-logo-transparent.webp";
const MONOGRAM_SRC = "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/shopsphere-monogram-transparent.png";

type BrandMarkProps = {
  className?: string;
  compact?: boolean;
  onDark?: boolean;
  variant?: "horizontal" | "stacked" | "mark";
};

export function BrandMark({
  className,
  compact = false,
  onDark = false,
  variant = "horizontal",
}: BrandMarkProps) {
  const resolvedVariant = compact ? "mark" : variant;
  const wordmark = onDark ? "text-[#F8F6F2]" : "text-[#141414]";

  if (resolvedVariant === "mark") {
    return (
      <Link
        href="/"
        aria-label="ShopSphere home"
        className={cn("relative block h-9 w-[22px] shrink-0 overflow-hidden", className)}
      >
        <Image src={MONOGRAM_SRC} alt="" fill className="object-contain" sizes="22px" priority />
      </Link>
    );
  }

  if (resolvedVariant === "stacked") {
    return (
      <Link
        href="/"
        aria-label="ShopSphere home"
        className={cn("relative block h-36 w-36 overflow-hidden", className)}
      >
        <Image src={LOGO_SRC} alt="" fill className="object-contain" sizes="144px" priority />
      </Link>
    );
  }

  return (
    <Link
      href="/"
      aria-label="ShopSphere home"
      className={cn("flex shrink-0 items-center gap-2.5", className)}
    >
      <span className="relative block h-9 w-[22px] shrink-0 overflow-hidden">
        <Image src={MONOGRAM_SRC} alt="" fill className="object-contain" sizes="22px" priority />
      </span>
      <span className={cn("font-serif text-[22px] font-normal tracking-tight", wordmark)}>
        Shop<span className="text-[#A68A64]">Sphere</span>
      </span>
    </Link>
  );
}
