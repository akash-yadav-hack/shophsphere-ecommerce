import postgres from "postgres";
import fs from "fs";

const env = fs.readFileSync(".env.local", "utf8");
const dbUrl = env.match(/^DATABASE_URL="?([^"\n]+)"?/m)?.[1];
if (!dbUrl) throw new Error("DATABASE_URL missing");
const sql = postgres(dbUrl, { prepare: false });

const categories = [
  { name: "Men", slug: "men", description: "Everyday and elevated styles for men.", imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menswear1.jpeg" },
  { name: "Women", slug: "women", description: "Modern fashion picks for women.", imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear1.avif" },
  { name: "Kids", slug: "kids", description: "Comfortable and playful styles for kids.", imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childwear1.avif" },
  { name: "Footwear", slug: "footwear", description: "Unisex footwear for daily comfort and style.", imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot1.avif" },
  { name: "Accessories", slug: "accessories", description: "Unisex accessories to complete your look.", imageUrl: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-1.avif" },
];

const productsByCategory = {
  men: [
    { name: "Classic Men's Jacket", slug: "classic-mens-jacket", description: "A versatile men's jacket designed for everyday wear with a clean, modern fit.", price: "2499.00", compareAtPrice: "3299.00", stock: 24, isFeatured: true, isTrending: true, isOffer: true, offerLabel: "24% OFF", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menswear1.jpeg", variantType: "size" },
    { name: "Urban Men's Tee", slug: "urban-mens-tee", description: "Soft, breathable tee for casual outings and daily comfort.", price: "899.00", compareAtPrice: null, stock: 40, isFeatured: false, isTrending: true, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menswear2.avif", variantType: "size" },
    { name: "Men's Casual Shirt", slug: "mens-casual-shirt", description: "A relaxed casual shirt that pairs well with jeans or chinos.", price: "1499.00", compareAtPrice: "1899.00", stock: 30, isFeatured: true, isTrending: false, isOffer: true, offerLabel: "Deal", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/mesnwear3.avif", variantType: "size" },
    { name: "Men's Everyday Layer", slug: "mens-everyday-layer", description: "Lightweight layering piece for changing weather and effortless style.", price: "1799.00", compareAtPrice: null, stock: 18, isFeatured: false, isTrending: false, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/men/menwear4.avif", variantType: "size" },
  ],
  women: [
    { name: "Women's Elegant Top", slug: "womens-elegant-top", description: "An elegant top with a flattering silhouette for work or weekends.", price: "1599.00", compareAtPrice: "1999.00", stock: 28, isFeatured: true, isTrending: true, isOffer: true, offerLabel: "20% OFF", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear1.avif", variantType: "size" },
    { name: "Women's Casual Set", slug: "womens-casual-set", description: "Comfort-first casual wear with a modern, easygoing look.", price: "1899.00", compareAtPrice: null, stock: 22, isFeatured: false, isTrending: true, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear2.avif", variantType: "size" },
    { name: "Women's Chic Outfit", slug: "womens-chic-outfit", description: "A chic outfit choice for day plans, outings, and casual events.", price: "2199.00", compareAtPrice: "2799.00", stock: 16, isFeatured: true, isTrending: false, isOffer: true, offerLabel: "Limited Offer", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear3.webp", variantType: "size" },
    { name: "Women's Daily Wear", slug: "womens-daily-wear", description: "Simple, stylish daily wear designed for comfort and confidence.", price: "1399.00", compareAtPrice: null, stock: 34, isFeatured: false, isTrending: false, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/women/womenwear4.avif", variantType: "size" },
  ],
  kids: [
    { name: "Kids Playful Tee", slug: "kids-playful-tee", description: "Bright and comfy tee made for playtime and all-day fun.", price: "699.00", compareAtPrice: null, stock: 35, isFeatured: true, isTrending: true, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childwear1.avif", variantType: "size" },
    { name: "Kids Comfort Outfit", slug: "kids-comfort-outfit", description: "Soft fabric and easy fit for active kids.", price: "999.00", compareAtPrice: "1299.00", stock: 26, isFeatured: false, isTrending: true, isOffer: true, offerLabel: "Kids Deal", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childwear2.avif", variantType: "size" },
    { name: "Kids Everyday Wear", slug: "kids-everyday-wear", description: "Durable everyday wear for school, outings, and play.", price: "849.00", compareAtPrice: null, stock: 30, isFeatured: false, isTrending: false, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/kids/childmanwear1.avif", variantType: "size" },
  ],
  footwear: [
    { name: "Unisex Street Sneakers", slug: "unisex-street-sneakers", description: "Comfortable unisex sneakers built for everyday movement.", price: "2999.00", compareAtPrice: "3599.00", stock: 20, isFeatured: true, isTrending: true, isOffer: true, offerLabel: "Hot Deal", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot1.avif", variantType: "shoe" },
    { name: "Unisex Daily Runners", slug: "unisex-daily-runners", description: "Lightweight runners with a breathable feel for daily use.", price: "2799.00", compareAtPrice: null, stock: 18, isFeatured: false, isTrending: true, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot2.avif", variantType: "shoe" },
    { name: "Unisex Comfort Walkers", slug: "unisex-comfort-walkers", description: "Supportive walking footwear with cushioned comfort.", price: "2599.00", compareAtPrice: "2999.00", stock: 15, isFeatured: false, isTrending: false, isOffer: true, offerLabel: "Save Now", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot3.avif", variantType: "shoe" },
    { name: "Unisex Casual Shoes", slug: "unisex-casual-shoes", description: "Casual shoes with a clean design for any outfit.", price: "2399.00", compareAtPrice: null, stock: 22, isFeatured: true, isTrending: false, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/footwear/men-women-foot4.avif", variantType: "shoe" },
  ],
  accessories: [
    { name: "Unisex Everyday Accessory", slug: "unisex-everyday-accessory", description: "A simple accessory that adds a polished touch to any look.", price: "799.00", compareAtPrice: null, stock: 50, isFeatured: true, isTrending: true, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-1.avif", variantType: "one-size" },
    { name: "Unisex Style Accent", slug: "unisex-style-accent", description: "A stylish accent piece designed for everyday versatility.", price: "999.00", compareAtPrice: "1299.00", stock: 42, isFeatured: false, isTrending: false, isOffer: true, offerLabel: "Accessory Deal", image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-2.avif", variantType: "one-size" },
    { name: "Unisex Minimal Add-on", slug: "unisex-minimal-add-on", description: "Minimal, practical, and easy to pair with any outfit.", price: "699.00", compareAtPrice: null, stock: 45, isFeatured: false, isTrending: true, isOffer: false, offerLabel: null, image: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/catalog/accessories/mens-women-acc-3.avif", variantType: "one-size" },
  ],
};

function variantsFor(type) {
  if (type === "shoe") return ["UK 6", "UK 7", "UK 8", "UK 9"].map((v) => ({ name: "Size", value: v, stock: 5 }));
  if (type === "one-size") return [{ name: "Size", value: "One Size", stock: 20 }];
  return ["S", "M", "L", "XL"].map((v) => ({ name: "Size", value: v, stock: 8 }));
}

try {
  console.log("Seeding (idempotent upsert; preserves existing orders/products)...");
  const [seedUser] = await sql`
    INSERT INTO "user" (id, name, email, email_verified)
    VALUES (${crypto.randomUUID()}, ${"Seed Reviewer"}, ${"seed.reviewer@example.com"}, ${true})
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
    RETURNING id`;

  let upsertedProducts = 0;
  for (const c of categories) {
    const [cat] = await sql`
      INSERT INTO categories (name, slug, description, image_url)
      VALUES (${c.name}, ${c.slug}, ${c.description}, ${c.imageUrl})
      ON CONFLICT (slug) DO UPDATE
      SET name = EXCLUDED.name,
          description = EXCLUDED.description,
          image_url = EXCLUDED.image_url,
          updated_at = now()
      RETURNING id, slug`;

    const list = productsByCategory[cat.slug] || [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const [prod] = await sql`
        INSERT INTO products (category_id, name, slug, description, price, compare_at_price, stock, is_featured, is_trending, is_offer, offer_label)
        VALUES (${cat.id}, ${p.name}, ${p.slug}, ${p.description}, ${p.price}, ${p.compareAtPrice}, ${p.stock}, ${p.isFeatured}, ${p.isTrending}, ${p.isOffer}, ${p.offerLabel})
        ON CONFLICT (slug) DO UPDATE
        SET category_id = EXCLUDED.category_id,
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            price = EXCLUDED.price,
            compare_at_price = EXCLUDED.compare_at_price,
            stock = EXCLUDED.stock,
            is_featured = EXCLUDED.is_featured,
            is_trending = EXCLUDED.is_trending,
            is_offer = EXCLUDED.is_offer,
            offer_label = EXCLUDED.offer_label,
            updated_at = now()
        RETURNING id, name`;
      upsertedProducts++;

      // Replace images/variants for this product so seed data stays correct without deleting products referenced by orders.
      await sql`DELETE FROM product_images WHERE product_id = ${prod.id}`;
      await sql`INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (${prod.id}, ${p.image}, ${p.name}, 0)`;

      await sql`DELETE FROM product_variants WHERE product_id = ${prod.id}`;
      for (const v of variantsFor(p.variantType)) {
        await sql`INSERT INTO product_variants (product_id, name, value, price_delta, stock)
          VALUES (${prod.id}, ${v.name}, ${v.value}, ${"0.00"}, ${v.stock})`;
      }

      if (i % 2 === 0) {
        const [existingReview] = await sql`
          SELECT id FROM product_reviews WHERE product_id = ${prod.id} AND user_id = ${seedUser.id} LIMIT 1`;
        if (!existingReview) {
          await sql`INSERT INTO product_reviews (product_id, user_id, rating, comment)
            VALUES (${prod.id}, ${seedUser.id}, ${5 - (i % 3)}, ${`Great quality and value for ${prod.name}.`})`;
        }
      }
    }
  }

  // Repair: ensure every product has a primary image (covers pre-existing DB rows not in the seed list).
  const missingImages = await sql`
    SELECT p.id, p.name, c.image_url AS category_image
    FROM products p
    JOIN categories c ON c.id = p.category_id
    LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.sort_order = 0
    WHERE pi.id IS NULL`;
  for (const p of missingImages) {
    const url = p.category_image || "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1600&q=80";
    await sql`INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (${p.id}, ${url}, ${p.name}, 0)`;
    console.log(`Added fallback image for: ${p.name}`);
  }

  const counts = await sql`
    SELECT
      (SELECT count(*)::int FROM categories) AS categories,
      (SELECT count(*)::int FROM products) AS products,
      (SELECT count(*)::int FROM product_images) AS product_images,
      (SELECT count(*)::int FROM product_variants) AS product_variants,
      (SELECT count(*)::int FROM product_reviews) AS product_reviews,
      (SELECT count(*)::int FROM orders) AS orders,
      (SELECT count(*)::int FROM order_items) AS order_items`;
  console.log(`Seed complete. Upserted ${upsertedProducts} catalog products. Repaired ${missingImages.length} missing primary images.`);
  console.log(counts[0]);
} finally {
  await sql.end();
}
