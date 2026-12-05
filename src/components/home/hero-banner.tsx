"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { heroBannerSlides } from "./hero-banners";

const AUTOPLAY_MS = 5000;

export function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressRun, setProgressRun] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.visibilityState === "hidden");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const goTo = useCallback((index: number) => {
    const total = heroBannerSlides.length;
    setActiveIndex((index + total) % total);
    setProgress(0);
    setProgressRun((r) => r + 1);
  }, []);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % heroBannerSlides.length);
    setProgress(0);
    setProgressRun((r) => r + 1);
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + heroBannerSlides.length) % heroBannerSlides.length);
    setProgress(0);
    setProgressRun((r) => r + 1);
  }, []);

  const paused = isPaused || isTabHidden || isReducedMotion;

  useEffect(() => {
    if (paused) return;

    const start = performance.now();
    let frame = 0;
    let timer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / AUTOPLAY_MS) * 100);
      setProgress(pct);
      if (elapsed < AUTOPLAY_MS) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);
    timer = window.setTimeout(() => {
      setActiveIndex((i) => (i + 1) % heroBannerSlides.length);
      setProgress(0);
      setProgressRun((r) => r + 1);
    }, AUTOPLAY_MS);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [paused, progressRun]);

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
    <section className="bg-[#F8F6F2]" aria-roledescription="carousel" aria-label="ShopSphere promotional campaigns">
      <div className="mx-auto max-w-[1600px] px-6 py-6 lg:px-10">
        <div
          className="group relative overflow-hidden border border-[#E5E0D8] bg-[#141414]"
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
                    <div className="relative min-h-[62svh] overflow-hidden sm:min-h-[460px] lg:min-h-[480px]">
                      <div
                        className={cn(
                          "absolute inset-0",
                          !isReducedMotion && "transition-[opacity,transform] duration-700 ease-out",
                          active ? "opacity-100 scale-100" : "opacity-80 scale-105",
                        )}
                      >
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
                      </div>

                      <div className={cn("absolute inset-0", slide.overlayClassName)} />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,20,20,0.05)_0%,rgba(20,20,20,0.00)_30%,rgba(20,20,20,0.12)_100%)]" />

                      <div className="relative z-10 flex min-h-[62svh] items-end sm:min-h-[460px] sm:items-center lg:min-h-[480px]">
                        <div className="flex w-full max-w-3xl flex-col items-start justify-center gap-4 px-5 pb-20 pt-10 sm:gap-5 sm:px-10 sm:pb-24 sm:pt-14 lg:px-16 lg:pb-20">
                          <p className="text-[10px] uppercase tracking-[0.22em] text-[#F8F6F2]/75 sm:text-[11px] sm:tracking-[0.24em]">
                            {slide.eyebrow}
                          </p>
                          <h2 className="max-w-[10ch] font-heading text-[2.2rem] font-medium leading-[0.95] tracking-tight text-[#F8F6F2] sm:max-w-[12ch] sm:text-5xl lg:text-[4.5rem]">
                            {slide.title}
                          </h2>
                          <p className="m-0 max-w-[34ch] text-[13px] leading-[1.65] text-[#F8F6F2]/85 sm:max-w-[460px] sm:text-base lg:text-lg">
                            {slide.description}
                          </p>
                          <div className="relative mt-1 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-[14px]">
                            <Button
                              asChild
                              size="lg"
                              className="h-11 w-full min-w-[160px] border border-[#F8F6F2] bg-[#F8F6F2] px-8 text-[11px] uppercase tracking-[0.12em] text-[#141414] hover:bg-transparent hover:text-[#F8F6F2] sm:h-12 sm:w-auto"
                            >
                              <Link href={slide.primaryCta.href} tabIndex={active ? 0 : -1}>
                                Shop Now
                              </Link>
                            </Button>
                            <Button
                              asChild
                              size="lg"
                              variant="outline"
                              className="h-11 w-full min-w-[160px] border-[#F8F6F2]/55 bg-transparent px-8 text-[11px] uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#F8F6F2]/10 hover:text-[#F8F6F2] sm:h-12 sm:w-auto"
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
              className="pointer-events-auto h-11 w-11 border border-[#F8F6F2]/30 bg-[#141414]/20 text-[#F8F6F2] opacity-80 backdrop-blur-sm transition-opacity hover:bg-[#141414]/40 hover:text-[#F8F6F2] group-hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={next}
              aria-label="Next promotional banner"
              className="pointer-events-auto h-11 w-11 border border-[#F8F6F2]/30 bg-[#141414]/20 text-[#F8F6F2] opacity-80 backdrop-blur-sm transition-opacity hover:bg-[#141414]/40 hover:text-[#F8F6F2] group-hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 px-4 pb-4 sm:px-8 sm:pb-6">
            <div className="flex items-center gap-3" aria-label="Slide counter">
              <span className="font-heading text-xl text-[#F8F6F2] sm:text-2xl">
                {String(activeIndex + 1).padStart(2, "0")} / {String(heroBannerSlides.length).padStart(2, "0")}
              </span>
              <div className="h-px w-16 bg-[#F8F6F2]/25 sm:w-24">
                <div className="h-px bg-[#A68A64] transition-all duration-500" style={{ width: `${((activeIndex + 1) / heroBannerSlides.length) * 100}%` }} />
              </div>
            </div>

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
                      "relative h-px overflow-hidden transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#A68A64]",
                      active ? "w-10 bg-[#F8F6F2]/30" : "w-4 bg-[#F8F6F2]/35 hover:bg-[#F8F6F2]/60",
                    )}
                  >
                    {active ? (
                      <span
                        className="absolute inset-y-0 left-0 bg-[#F8F6F2]"
                        style={{ width: `${progress}%` }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="absolute right-4 top-4 z-20 flex gap-2 sm:hidden">
            <Button type="button" variant="secondary" size="icon" onClick={prev} aria-label="Previous promotional banner" className="h-9 w-9 border border-[#F8F6F2]/30 bg-[#141414]/20 text-[#F8F6F2] backdrop-blur-sm hover:bg-[#141414]/40 hover:text-[#F8F6F2]">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button type="button" variant="secondary" size="icon" onClick={next} aria-label="Next promotional banner" className="h-9 w-9 border border-[#F8F6F2]/30 bg-[#141414]/20 text-[#F8F6F2] backdrop-blur-sm hover:bg-[#141414]/40 hover:text-[#F8F6F2]">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
