"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { heroBannerSlides } from "./hero-banners";

const AUTOPLAY_MS = 4500;

export function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const goTo = useCallback((index: number) => {
    const total = heroBannerSlides.length;
    setActiveIndex((index + total) % total);
  }, []);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % heroBannerSlides.length);
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + heroBannerSlides.length) % heroBannerSlides.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(next, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [isPaused, next]);

  const onTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  };

  const onTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current == null) return;
    touchDeltaX.current = (e.touches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
  };

  const onTouchEnd = () => {
    if (Math.abs(touchDeltaX.current) > 45) {
      if (touchDeltaX.current < 0) next();
      else prev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  return (
    <section className="bg-background" aria-roledescription="carousel" aria-label="ShopSphere promotional campaigns">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div
          className="group relative overflow-hidden rounded-[2px] border border-[#DED7CB] bg-[#29251F]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsPaused(false);
          }}
        >
          <div
            className="overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <div
              className={cn(
                "flex",
                !isReducedMotion && "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
              aria-live="off"
            >
              {heroBannerSlides.map((slide, index) => {
                const active = index === activeIndex;
                return (
                  <article
                    key={slide.id}
                    className="relative min-w-full"
                    aria-roledescription="slide"
                    aria-label={`${index + 1} of ${heroBannerSlides.length}: ${slide.eyebrow}`}
                    aria-hidden={!active}
                  >
                    <div className="relative min-h-[440px] sm:min-h-[460px] lg:min-h-[480px]">
                      <Image
                        src={slide.image}
                        alt={slide.imageAlt}
                        fill
                        priority={index === 0}
                        loading={index === 0 ? "eager" : "lazy"}
                        sizes="(max-width: 1280px) 100vw, 1280px"
                        className="object-cover"
                        style={{ objectPosition: slide.objectPosition }}
                      />

                      <div className={cn("absolute inset-0", slide.overlayClassName)} />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(41,37,31,0.06)_0%,rgba(41,37,31,0.00)_30%,rgba(41,37,31,0.10)_100%)]" />

                      <div className="relative z-10 flex min-h-[440px] items-end sm:min-h-[460px] sm:items-center lg:min-h-[480px]">
                        <div className="flex w-full max-w-3xl flex-col items-start justify-center gap-5 px-6 pb-24 pt-12 sm:px-10 sm:pb-24 sm:pt-14 lg:px-16 lg:pb-20">
                          <p
                            className={cn(
                              "text-[11px] font-semibold tracking-[0.28em] sm:text-xs",
                              slide.accentClassName,
                            )}
                          >
                            {slide.eyebrow}
                          </p>
                          <h2 className="max-w-[11ch] font-heading text-4xl font-semibold leading-[0.95] tracking-tight text-[#F5F1E9] sm:max-w-[12ch] sm:text-5xl lg:text-[4.5rem]">
                            {slide.title}
                          </h2>
                          <p className="m-0 max-w-[460px] text-sm leading-[1.6] text-[#F5F1E9]/88 sm:text-base lg:text-lg">
                            {slide.description}
                          </p>
                          <div className="relative mt-1 flex flex-wrap items-center gap-[14px]">
                            <Button
                              asChild
                              size="lg"
                              className="h-12 min-w-[160px] rounded-none bg-[#F5F1E9] px-8 text-[13px] font-medium tracking-wide text-[#29251F] transition-colors duration-300 hover:bg-white"
                            >
                              <Link href={slide.primaryCta.href} tabIndex={active ? 0 : -1}>
                                Shop Now
                              </Link>
                            </Button>
                            <Button
                              asChild
                              size="lg"
                              variant="outline"
                              className="h-12 min-w-[160px] rounded-none border-[#F5F1E9]/60 bg-transparent px-8 text-[13px] font-medium tracking-wide text-[#F5F1E9] transition-colors duration-300 hover:bg-[#F5F1E9]/10 hover:text-[#F5F1E9]"
                            >
                              <Link href={slide.secondaryCta.href} tabIndex={active ? 0 : -1}>
                                Explore More
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-between px-4 sm:flex lg:px-5">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={prev}
              aria-label="Previous promotional banner"
              className="pointer-events-auto h-11 w-11 rounded-none border border-[#F5F1E9]/30 bg-[#29251F]/20 text-[#F5F1E9] backdrop-blur-sm hover:bg-[#29251F]/40 hover:text-[#F5F1E9]"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={next}
              aria-label="Next promotional banner"
              className="pointer-events-auto h-11 w-11 rounded-none border border-[#F5F1E9]/30 bg-[#29251F]/20 text-[#F5F1E9] backdrop-blur-sm hover:bg-[#29251F]/40 hover:text-[#F5F1E9]"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>



          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 px-5 pb-5 sm:px-8 sm:pb-6">
            <div className="flex items-center gap-2" role="tablist" aria-label="Promotional banner slides">
              {heroBannerSlides.map((slide, index) => {
                const active = index === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Go to ${slide.eyebrow} banner`}
                    onClick={() => goTo(index)}
                    className={cn(
                      "h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C3A77D]",
                      active ? "w-8 bg-[#F5F1E9]" : "w-2 bg-[#F5F1E9]/45 hover:bg-[#F5F1E9]/70",
                    )}
                  />
                );
              })}
            </div>

            <div className="hidden items-center gap-3 sm:flex">
              <span className="text-xs font-medium tracking-[0.2em] text-[#F5F1E9]/70">
                {String(activeIndex + 1).padStart(2, "0")} / {String(heroBannerSlides.length).padStart(2, "0")}
              </span>
              <div className="flex gap-2 sm:hidden">
                <Button type="button" variant="secondary" size="icon" onClick={prev} aria-label="Previous slide" className="h-9 w-9 rounded-full bg-white/15 text-white hover:bg-white/25">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button type="button" variant="secondary" size="icon" onClick={next} aria-label="Next slide" className="h-9 w-9 rounded-full bg-white/15 text-white hover:bg-white/25">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="absolute right-4 top-4 z-20 flex gap-2 sm:hidden">
            <Button type="button" variant="secondary" size="icon" onClick={prev} aria-label="Previous promotional banner" className="h-9 w-9 rounded-none border border-[#F5F1E9]/30 bg-[#29251F]/20 text-[#F5F1E9] backdrop-blur-sm hover:bg-[#29251F]/40 hover:text-[#F5F1E9]">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button type="button" variant="secondary" size="icon" onClick={next} aria-label="Next promotional banner" className="h-9 w-9 rounded-none border border-[#F5F1E9]/30 bg-[#29251F]/20 text-[#F5F1E9] backdrop-blur-sm hover:bg-[#29251F]/40 hover:text-[#F5F1E9]">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
