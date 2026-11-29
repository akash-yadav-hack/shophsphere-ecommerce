import { and, asc, desc, eq, gte, ilike, lte, or, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { categories, productImages, productReviews, productVariants as productVariantsTable, products, user } from "@/db/schema";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  price: string;
  compareAtPrice: string | null;
  isOffer: boolean;
  offerLabel: string | null;
  imageUrl: string | null;
  categorySlug: string;
  categoryName: string;
  stock: number;
};

const cardSelection = {
  id: products.id,
  name: products.name,
  slug: products.slug,
  price: products.price,
  compareAtPrice: products.compareAtPrice,
  isOffer: products.isOffer,
  offerLabel: products.offerLabel,
  imageUrl: productImages.url,
  categorySlug: categories.slug,
  categoryName: categories.name,
  stock: products.stock,
};

async function getProducts(whereClause: ReturnType<typeof eq> | ReturnType<typeof and>, limit: number) {
  return db
    .select(cardSelection)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(
      productImages,
      and(eq(productImages.productId, products.id), eq(productImages.sortOrder, 0)),
    )
    .where(whereClause)
    .orderBy(desc(products.createdAt))
    .limit(limit);
}

export async function getFeaturedProducts(limit = 4) {
  return getProducts(eq(products.isFeatured, true), limit);
}

export async function getTrendingProducts(limit = 4) {
  return getProducts(eq(products.isTrending, true), limit);
}

export async function getOfferProducts(limit = 4) {
  return getProducts(eq(products.isOffer, true), limit);
}

export async function getAllProducts() {
  return db
    .select(cardSelection)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(
      productImages,
      and(eq(productImages.productId, products.id), eq(productImages.sortOrder, 0)),
    )
    .orderBy(desc(products.createdAt));
}

export async function getCategories() {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      imageUrl: categories.imageUrl,
    })
    .from(categories)
    .orderBy(categories.name);
}

export async function getCategoryBySlug(slug: string) {
  const [category] = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      imageUrl: categories.imageUrl,
    })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  return category ?? null;
}

export async function getProductsByCategorySlug(slug: string) {
  return db
    .select(cardSelection)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(
      productImages,
      and(eq(productImages.productId, products.id), eq(productImages.sortOrder, 0)),
    )
    .where(eq(categories.slug, slug))
    .orderBy(desc(products.createdAt));
}

export type ProductFilters = {
  search?: string;
  category?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "name";
  minPrice?: string;
  maxPrice?: string;
};

export async function getFilteredProducts(filters: ProductFilters) {
  const conditions: SQL[] = [];

  if (filters.search) {
    const q = `%${filters.search}%`;
    conditions.push(or(ilike(products.name, q), ilike(products.description, q))!);
  }
  if (filters.category) conditions.push(eq(categories.slug, filters.category));
  if (filters.minPrice) conditions.push(gte(products.price, filters.minPrice));
  if (filters.maxPrice) conditions.push(lte(products.price, filters.maxPrice));

  const orderBy =
    filters.sort === "price-asc"
      ? asc(products.price)
      : filters.sort === "price-desc"
        ? desc(products.price)
        : filters.sort === "name"
          ? asc(products.name)
          : desc(products.createdAt);

  return db
    .select(cardSelection)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(
      productImages,
      and(eq(productImages.productId, products.id), eq(productImages.sortOrder, 0)),
    )
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(orderBy);
}

export async function getProductBySlug(slug: string) {
  const [product] = await db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      description: products.description,
      price: products.price,
      compareAtPrice: products.compareAtPrice,
      stock: products.stock,
      isOffer: products.isOffer,
      offerLabel: products.offerLabel,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.slug, slug))
    .limit(1);

  if (!product) return null;

  const [images, variants, reviews] = await Promise.all([
    db
      .select({ id: productImages.id, url: productImages.url, alt: productImages.alt })
      .from(productImages)
      .where(eq(productImages.productId, product.id))
      .orderBy(asc(productImages.sortOrder)),
    db
      .select({ id: productVariantsTable.id, name: productVariantsTable.name, value: productVariantsTable.value, stock: productVariantsTable.stock })
      .from(productVariantsTable)
      .where(eq(productVariantsTable.productId, product.id)),
    db
      .select({ id: productReviews.id, rating: productReviews.rating, comment: productReviews.comment, imageUrl: productReviews.imageUrl, createdAt: productReviews.createdAt, userName: user.name })
      .from(productReviews)
      .innerJoin(user, eq(productReviews.userId, user.id))
      .where(eq(productReviews.productId, product.id))
      .orderBy(desc(productReviews.createdAt)),
  ]);

  return { ...product, images, variants, reviews };
}
