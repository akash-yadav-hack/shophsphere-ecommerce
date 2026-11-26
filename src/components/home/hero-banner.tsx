"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

type Slide = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

const slides: Slide[] = [
  {
    eyebrow: "Recent Sale",
    title: "Fresh deals on everyday styles",
    description: "Grab limited-time offers on trending picks across men, women, and accessories.",
    image: "/images/catalog/men/menswear1.jpeg",
    alt: "Recent sale banner featuring men's fashion",
    primaryCta: { label: "Shop Offers", href: "/products?sort=newest" },
    secondaryCta: { label: "View All Products", href: "/products" },
  },
  {
    eyebrow: "Top Selling",
    title: "Our most-loved products",
    description: "Discover the styles customers are adding to their carts right now.",
    image: "/images/catalog/women/womenwear1.avif",
    alt: "Top selling women's fashion",
    primaryCta: { label: "Shop Best Sellers", href: "/products" },
    secondaryCta: { label: "Explore Categories", href: "/categories" },
  },
  {
    eyebrow: "Trending Now",
    title: "Looks everyone is talking about",
    description: "Stay ahead with trending outfits and must-have essentials.",
    image: "/images/catalog/footwear/men-women-foot1.avif",
    alt: "Trending footwear collection",
    primaryCta: { label: "Explore Trending", href: "/products?sort=newest" },
    secondaryCta: { label: "Shop Footwear", href: "/categories/footwear" },
  },
  {
    eyebrow: "New Arrivals",
    title: "New season, new favorites",
    description: "Refresh your wardrobe with the latest arrivals curated for you.",
    image: "/images/catalog/women/womenwear2.avif",
    alt: "New arrivals women's collection",
    primaryCta: { label: "Shop New Arrivals", href: "/products?sort=newest" },
    secondaryCta: { label: "Browse Categories", href: "/categories" },
  },
  {
    eyebrow: "Men's Collection",
    title: "Sharp styles for every day",
    description: "From casual layers to standout essentials, find your next go-to look.",
    image: "/images/catalog/men/menswear2.avif",
    alt: "Men's collection banner",
    primaryCta: { label: "Shop Men", href: "/categories/men" },
    secondaryCta: { label: "All Products", href: "/products" },
  },
  {
    eyebrow: "Women's Collection",
    title: "Effortless style, your way",
    description: "Discover elegant, comfortable, and modern picks for every occasion.",
    image: "/images/catalog/women/womenwear3.webp",
    alt: "Women's collection banner",
    primaryCta: { label: "Shop Women", href: "/categories/women" },
    secondaryCta: { label: "View Offers", href: "/products" },
  },
  {
    eyebrow: "Kids & Comfort",
    title: "Playful styles for little ones",
    description: "Comfortable, durable, and fun outfits made for everyday adventures.",
    image: "/images/catalog/kids/childwear1.avif",
    alt: "Kids collection banner",
    primaryCta: { label: "Shop Kids", href: "/categories/kids" },
    secondaryCta: { label: "Browse All", href: "/products" },
  },
  {
    eyebrow: "Accessories Spotlight",
    title: "Complete the look",
    description: "Top off your outfit with accessories that make a statement.",
    image: "/images/catalog/accessories/mens-women-acc-1.avif",
    alt: "Accessories collection banner",
    primaryCta: { label: "Shop Accessories", href: "/categories/accessories" },
    secondaryCta: { label: "Top Picks", href: "/products" },
  },
];

export function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused]);

  const goTo = (index: number) => setCurrent(index);
  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);
  const next = () => setCurrent((c) => (c + 1) % slides.length);

  const slide = slides[current];

  return (
    <section
      className="border-b bg-muted/20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Promotional banner carousel"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-16">
        <div className="order-2 lg:order-1">
          <p className="text-sm font-medium uppercase tracking-wide text-primary">{slide.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{slide.title}</h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">{slide.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={slide.primaryCta.href}>{slide.primaryCta.label}</Link>
            </Button>
            {slide.secondaryCta ? (
              <Button asChild variant="outline" size="lg">
                <Link href={slide.secondaryCta.href}>{slide.secondaryCta.label}</Link>
              </Button>
            ) : null}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <Button variant="outline" size="icon" onClick={prev} aria-label="Previous slide">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}: ${s.eyebrow}`}
                  className={`h-2.5 rounded-full transition-all ${
                    i === current ? "w-8 bg-primary" : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
            <Button variant="outline" size="icon" onClick={next} aria-label="Next slide">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <span className="ml-2 text-xs text-muted-foreground">
              {current + 1} / {slides.length}
            </span>
          </div>
        </div>

        <div className="order-1 relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted lg:order-2">
          <Image
            src={slide.image}
            alt={slide.alt}
            fill
            priority={current === 0}
            className="object-contain p-4 transition-opacity duration-300"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>
    </section>
  );
}
