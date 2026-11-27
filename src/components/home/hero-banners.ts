export type HeroBannerSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
  objectPosition: string;
  overlayClassName: string;
  accentClassName: string;
};

export const heroBannerSlides: HeroBannerSlide[] = [
  {
    id: "new-season",
    eyebrow: "NEW SEASON EDIT",
    title: "Effortless Style, Refined.",
    description:
      "Contemporary silhouettes and natural textures designed for a wardrobe that feels considered.",
    primaryCta: { label: "Shop Now", href: "/products" },
    secondaryCta: { label: "Explore More", href: "/categories" },
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Elegant fashion editorial with neutral toned clothing",
    objectPosition: "center 28%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(41,37,31,0.62)_0%,rgba(41,37,31,0.38)_34%,rgba(41,37,31,0.12)_58%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#DED7CB]",
  },
  {
    id: "mens-fashion",
    eyebrow: "MEN'S COLLECTION",
    title: "Modern Classics for Him.",
    description:
      "Clean tailoring, relaxed layers, and everyday essentials crafted with quiet confidence.",
    primaryCta: { label: "Shop Now", href: "/categories/men" },
    secondaryCta: { label: "Explore More", href: "/products" },
    image:
      "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Man wearing refined contemporary menswear",
    objectPosition: "center 20%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(41,37,31,0.66)_0%,rgba(41,37,31,0.42)_36%,rgba(41,37,31,0.14)_60%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#DED7CB]",
  },
  {
    id: "womens-fashion",
    eyebrow: "WOMEN'S COLLECTION",
    title: "Grace in Every Detail.",
    description:
      "Soft lines, elevated fabrics, and timeless pieces made to move beautifully through your day.",
    primaryCta: { label: "Shop Now", href: "/categories/women" },
    secondaryCta: { label: "Explore More", href: "/products" },
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Woman in elegant contemporary fashion",
    objectPosition: "center 30%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(41,37,31,0.64)_0%,rgba(41,37,31,0.40)_36%,rgba(41,37,31,0.12)_62%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#DED7CB]",
  },
  {
    id: "footwear",
    eyebrow: "FOOTWEAR EDIT",
    title: "Steps Worth Taking.",
    description:
      "From understated sneakers to polished staples, discover footwear designed for comfort and style.",
    primaryCta: { label: "Shop Now", href: "/categories/footwear" },
    secondaryCta: { label: "Explore More", href: "/products" },
    image:
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Premium fashion footwear in a styled setting",
    objectPosition: "center 55%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(41,37,31,0.62)_0%,rgba(41,37,31,0.38)_34%,rgba(41,37,31,0.10)_58%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#DED7CB]",
  },
  {
    id: "accessories",
    eyebrow: "ACCESSORIES",
    title: "The Art of Finishing.",
    description:
      "Thoughtful accessories that bring character, balance, and polish to every look.",
    primaryCta: { label: "Shop Now", href: "/categories/accessories" },
    secondaryCta: { label: "Explore More", href: "/products" },
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Luxury fashion accessories styled elegantly",
    objectPosition: "center 45%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(41,37,31,0.68)_0%,rgba(41,37,31,0.44)_34%,rgba(41,37,31,0.14)_62%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#DED7CB]",
  },
  {
    id: "kids",
    eyebrow: "KIDS' COLLECTION",
    title: "Playful, Polished, Comfortable.",
    description:
      "Easygoing styles for little ones, made with softness, durability, and charm.",
    primaryCta: { label: "Shop Now", href: "/categories/kids" },
    secondaryCta: { label: "Explore More", href: "/products" },
    image:
      "https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Children wearing stylish contemporary clothing",
    objectPosition: "center 28%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(41,37,31,0.60)_0%,rgba(41,37,31,0.36)_34%,rgba(41,37,31,0.10)_60%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#DED7CB]",
  },
  {
    id: "special-collection",
    eyebrow: "SPECIAL COLLECTION",
    title: "Curated for the Season.",
    description:
      "A limited selection of standout pieces, chosen for their texture, tone, and timeless appeal.",
    primaryCta: { label: "Shop Now", href: "/products" },
    secondaryCta: { label: "Explore More", href: "/categories" },
    image:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Fashion model in a curated seasonal collection",
    objectPosition: "center 22%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(59,48,41,0.70)_0%,rgba(72,85,72,0.42)_42%,rgba(137,145,123,0.12)_70%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#C3A77D]",
  },
  {
    id: "offers",
    eyebrow: "LIMITED OFFERS",
    title: "Refined Finds, Thoughtful Prices.",
    description:
      "Discover selected styles across the collection, available for a limited time.",
    primaryCta: { label: "Shop Now", href: "/products" },
    secondaryCta: { label: "Explore More", href: "/categories" },
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Curated fashion clothing collection on display",
    objectPosition: "center 35%",
    overlayClassName:
      "bg-[linear-gradient(90deg,rgba(41,52,45,0.72)_0%,rgba(72,85,72,0.44)_45%,rgba(137,145,123,0.14)_72%,rgba(41,37,31,0.00)_100%)]",
    accentClassName: "text-[#C3A77D]",
  },
];
