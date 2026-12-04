import "dotenv/config";

import { eq } from "drizzle-orm";

import { db } from "./index";
import {
  categories,
  productImages,
  productReviews,
  productVariants,
  products,
  user,
} from "./schema";

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  price: string;
  compareAtPrice?: string;
  stock: number;
  isFeatured: boolean;
  isTrending: boolean;
  isOffer: boolean;
  offerLabel?: string;
  image: string;
  variantType: "size" | "shoe" | "one-size";
};

const categorySeed = [
  {
    name: "Men",
    slug: "men",
    description: "Everyday and elevated styles for men.",
    imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menswear1.jpeg",
  },
  {
    name: "Women",
    slug: "women",
    description: "Modern fashion picks for women.",
    imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear1.avif",
  },
  {
    name: "Kids",
    slug: "kids",
    description: "Comfortable and playful styles for kids.",
    imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childwear1.avif",
  },
  {
    name: "Footwear",
    slug: "footwear",
    description: "Unisex footwear for daily comfort and style.",
    imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot1.avif",
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Unisex accessories to complete your look.",
    imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-1.avif",
  },
] as const;

const productsByCategory: Record<string, SeedProduct[]> = {
  men: [
    {
      name: "Classic Men's Jacket",
      slug: "classic-mens-jacket",
      description: "A versatile men's jacket designed for everyday wear with a clean, modern fit.",
      price: "2499.00",
      compareAtPrice: "3299.00",
      stock: 24,
      isFeatured: true,
      isTrending: true,
      isOffer: true,
      offerLabel: "24% OFF",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menswear1.jpeg",
      variantType: "size",
    },
    {
      name: "Urban Men's Tee",
      slug: "urban-mens-tee",
      description: "Soft, breathable tee for casual outings and daily comfort.",
      price: "899.00",
      stock: 40,
      isFeatured: false,
      isTrending: true,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menswear2.avif",
      variantType: "size",
    },
    {
      name: "Men's Casual Shirt",
      slug: "mens-casual-shirt",
      description: "A relaxed casual shirt that pairs well with jeans or chinos.",
      price: "1499.00",
      compareAtPrice: "1899.00",
      stock: 30,
      isFeatured: true,
      isTrending: false,
      isOffer: true,
      offerLabel: "Deal",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/mesnwear3.avif",
      variantType: "size",
    },
    {
      name: "Men's Everyday Layer",
      slug: "mens-everyday-layer",
      description: "Lightweight layering piece for changing weather and effortless style.",
      price: "1799.00",
      stock: 18,
      isFeatured: false,
      isTrending: false,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menwear4.avif",
      variantType: "size",
    },
    {
      name: "Minimalist Overshirt",
      slug: "minimalist-overshirt",
      description: "A clean overshirt with a relaxed structure for layering across seasons.",
      price: "2199.00",
      compareAtPrice: "2699.00",
      stock: 22,
      isFeatured: false,
      isTrending: true,
      isOffer: true,
      offerLabel: "New",
      image: "https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=1200&q=80",
      variantType: "size",
    },
    {
      name: "Oxford Button-Down Shirt",
      slug: "oxford-button-down-shirt",
      description: "A crisp oxford shirt with a tailored-but-easy fit for work and weekends.",
      price: "1899.00",
      stock: 25,
      isFeatured: true,
      isTrending: false,
      isOffer: false,
      image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=80",
      variantType: "size",
    },
    {
      name: "Relaxed Linen Shirt",
      slug: "relaxed-linen-shirt",
      description: "Breathable linen shirt with a relaxed drape for warm-weather comfort.",
      price: "1699.00",
      stock: 28,
      isFeatured: false,
      isTrending: true,
      isOffer: false,
      image: "https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=1200&q=80",
      variantType: "size",
    },
    {
      name: "Tailored Men's Outfit",
      slug: "tailored-mens-outfit",
      description: "A sharp tailored look designed for elevated everyday and occasion wear.",
      price: "3299.00",
      compareAtPrice: "3999.00",
      stock: 20,
      isFeatured: true,
      isTrending: true,
      isOffer: true,
      offerLabel: "Limited",
      image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1200&q=80",
      variantType: "size",
    },
  ],
  women: [
    {
      name: "Women's Elegant Top",
      slug: "womens-elegant-top",
      description: "An elegant top with a flattering silhouette for work or weekends.",
      price: "1599.00",
      compareAtPrice: "1999.00",
      stock: 28,
      isFeatured: true,
      isTrending: true,
      isOffer: true,
      offerLabel: "20% OFF",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear1.avif",
      variantType: "size",
    },
    {
      name: "Women's Casual Set",
      slug: "womens-casual-set",
      description: "Comfort-first casual wear with a modern, easygoing look.",
      price: "1899.00",
      stock: 22,
      isFeatured: false,
      isTrending: true,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear2.avif",
      variantType: "size",
    },
    {
      name: "Women's Chic Outfit",
      slug: "womens-chic-outfit",
      description: "A chic outfit choice for day plans, outings, and casual events.",
      price: "2199.00",
      compareAtPrice: "2799.00",
      stock: 16,
      isFeatured: true,
      isTrending: false,
      isOffer: true,
      offerLabel: "Limited Offer",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear3.webp",
      variantType: "size",
    },
    {
      name: "Women's Daily Wear",
      slug: "womens-daily-wear",
      description: "Simple, stylish daily wear designed for comfort and confidence.",
      price: "1399.00",
      stock: 34,
      isFeatured: false,
      isTrending: false,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear4.avif",
      variantType: "size",
    },
    {
      name: "Women's Editorial Co-Ord",
      slug: "womens-editorial-co-ord",
      description: "A refined co-ord set with editorial styling for polished day-to-evening wear.",
      price: "3499.00",
      compareAtPrice: "4299.00",
      stock: 18,
      isFeatured: true,
      isTrending: true,
      isOffer: true,
      offerLabel: "Editor's Pick",
      image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80",
      variantType: "size",
    },
  ],
  kids: [
    {
      name: "Kids Playful Tee",
      slug: "kids-playful-tee",
      description: "Bright and comfy tee made for playtime and all-day fun.",
      price: "699.00",
      stock: 35,
      isFeatured: true,
      isTrending: true,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childwear1.avif",
      variantType: "size",
    },
    {
      name: "Kids Comfort Outfit",
      slug: "kids-comfort-outfit",
      description: "Soft fabric and easy fit for active kids.",
      price: "999.00",
      compareAtPrice: "1299.00",
      stock: 26,
      isFeatured: false,
      isTrending: true,
      isOffer: true,
      offerLabel: "Kids Deal",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childwear2.avif",
      variantType: "size",
    },
    {
      name: "Kids Everyday Wear",
      slug: "kids-everyday-wear",
      description: "Durable everyday wear for school, outings, and play.",
      price: "849.00",
      stock: 30,
      isFeatured: false,
      isTrending: false,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childmanwear1.avif",
      variantType: "size",
    },
  ],
  footwear: [
    {
      name: "Unisex Street Sneakers",
      slug: "unisex-street-sneakers",
      description: "Comfortable unisex sneakers built for everyday movement.",
      price: "2999.00",
      compareAtPrice: "3599.00",
      stock: 20,
      isFeatured: true,
      isTrending: true,
      isOffer: true,
      offerLabel: "Hot Deal",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot1.avif",
      variantType: "shoe",
    },
    {
      name: "Unisex Daily Runners",
      slug: "unisex-daily-runners",
      description: "Lightweight runners with a breathable feel for daily use.",
      price: "2799.00",
      stock: 18,
      isFeatured: false,
      isTrending: true,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot2.avif",
      variantType: "shoe",
    },
    {
      name: "Unisex Comfort Walkers",
      slug: "unisex-comfort-walkers",
      description: "Supportive walking footwear with cushioned comfort.",
      price: "2599.00",
      compareAtPrice: "2999.00",
      stock: 15,
      isFeatured: false,
      isTrending: false,
      isOffer: true,
      offerLabel: "Save Now",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot3.avif",
      variantType: "shoe",
    },
    {
      name: "Unisex Casual Shoes",
      slug: "unisex-casual-shoes",
      description: "Casual shoes with a clean design for any outfit.",
      price: "2399.00",
      stock: 22,
      isFeatured: true,
      isTrending: false,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot4.avif",
      variantType: "shoe",
    },
  ],
  accessories: [
    {
      name: "Unisex Everyday Accessory",
      slug: "unisex-everyday-accessory",
      description: "A simple accessory that adds a polished touch to any look.",
      price: "799.00",
      stock: 50,
      isFeatured: true,
      isTrending: true,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-1.avif",
      variantType: "one-size",
    },
    {
      name: "Unisex Style Accent",
      slug: "unisex-style-accent",
      description: "A stylish accent piece designed for everyday versatility.",
      price: "999.00",
      compareAtPrice: "1299.00",
      stock: 42,
      isFeatured: false,
      isTrending: false,
      isOffer: true,
      offerLabel: "Accessory Deal",
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-2.avif",
      variantType: "one-size",
    },
    {
      name: "Unisex Minimal Add-on",
      slug: "unisex-minimal-add-on",
      description: "Minimal, practical, and easy to pair with any outfit.",
      price: "699.00",
      stock: 45,
      isFeatured: false,
      isTrending: true,
      isOffer: false,
      image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-3.avif",
      variantType: "one-size",
    },
  ],
};

function variantsFor(type: SeedProduct["variantType"]) {
  if (type === "shoe") {
    return ["UK 6", "UK 7", "UK 8", "UK 9"].map((value) => ({ name: "Size", value, stock: 5 }));
  }
  if (type === "one-size") {
    return [{ name: "Size", value: "One Size", stock: 20 }];
  }
  return ["S", "M", "L", "XL"].map((value) => ({ name: "Size", value, stock: 8 }));
}

async function seed() {
  console.log("Seeding database...");

  await db.delete(productReviews);
  await db.delete(productVariants);
  await db.delete(productImages);
  await db.delete(products);
  await db.delete(categories);

  const seedUserEmail = "seed.reviewer@example.com";
  const existingUser = await db.query.user.findFirst({ where: eq(user.email, seedUserEmail) });
  let seedUserId = existingUser?.id;
  if (!seedUserId) {
    seedUserId = crypto.randomUUID();
    await db.insert(user).values({
      id: seedUserId,
      name: "Seed Reviewer",
      email: seedUserEmail,
      emailVerified: true,
      image: null,
    });
  }

  for (const category of categorySeed) {
    const [insertedCategory] = await db
      .insert(categories)
      .values(category)
      .returning({ id: categories.id, slug: categories.slug });

    const categoryProducts = productsByCategory[category.slug] ?? [];
    for (const [index, p] of categoryProducts.entries()) {
      const [insertedProduct] = await db
        .insert(products)
        .values({
          categoryId: insertedCategory.id,
          name: p.name,
          slug: p.slug,
          description: p.description,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          stock: p.stock,
          isFeatured: p.isFeatured,
          isTrending: p.isTrending,
          isOffer: p.isOffer,
          offerLabel: p.offerLabel,
        })
        .returning({ id: products.id, name: products.name });

      await db.insert(productImages).values({
        productId: insertedProduct.id,
        url: p.image,
        alt: p.name,
        sortOrder: 0,
      });

      const variants = variantsFor(p.variantType).map((v) => ({
        productId: insertedProduct.id,
        name: v.name,
        value: v.value,
        stock: v.stock,
        priceDelta: "0.00",
      }));
      if (variants.length) await db.insert(productVariants).values(variants);

      if (index % 2 === 0) {
        await db.insert(productReviews).values({
          productId: insertedProduct.id,
          userId: seedUserId,
          rating: 5 - (index % 3),
          comment: `Great quality and value for ${insertedProduct.name}.`,
        });
      }
    }
  }

  console.log("Seed completed successfully.");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
