import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function HeroBanner() {
  return (
    <section className="border-b bg-muted/20">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            New season collection
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Style that fits your everyday
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
            Discover men, women, kids, footwear, and accessories. Fresh picks, trending styles, and great offers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/products">Shop Now</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/categories">Explore Categories</Link></Button>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted">
          <Image
            src="/images/catalog/men/menswear1.jpeg"
            alt="Featured fashion collection"
            fill
            priority
            className="object-contain p-2 scale-110"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>
    </section>
  );
}
