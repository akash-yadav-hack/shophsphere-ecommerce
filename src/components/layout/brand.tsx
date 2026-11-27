import Link from "next/link";

import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  compact?: boolean;
  onDark?: boolean;
};

export function BrandMark({ className, compact = false, onDark = false }: BrandMarkProps) {
  const text = onDark ? "text-[#F5F1E9]" : "text-[#29251F]";
  const muted = onDark ? "text-[#C3A77D]" : "text-[#625F59]";
  const ring = onDark ? "stroke-[#C3A77D]" : "stroke-[#29251F]";
  const dot = onDark ? "fill-[#C3A77D]" : "fill-[#78816B]";

  return (
    <Link
      href="/"
      aria-label="ShopSphere home"
      className={cn("inline-flex items-center gap-2.5 transition-opacity hover:opacity-85", className)}
    >
      <svg width="32" height="32" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="32" cy="32" r="20" className={ring} strokeWidth="2.2" />
        <ellipse cx="32" cy="32" rx="20" ry="8.5" className={ring} strokeWidth="1.8" transform="rotate(25 32 32)" />
        <ellipse cx="32" cy="32" rx="20" ry="8.5" className={ring} strokeWidth="1.8" transform="rotate(-25 32 32)" />
        <circle cx="32" cy="32" r="2.6" className={dot} />
      </svg>
      {!compact ? (
        <span className={cn("font-heading text-[1.85rem] leading-none font-semibold tracking-[-0.02em]", text)}>
          Shop<span className={muted}>Sphere</span>
        </span>
      ) : null}
    </Link>
  );
}
