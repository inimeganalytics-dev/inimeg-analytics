import "server-only";
import { and, asc, desc, eq, exists, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, productImages, products, variants } from "@/db/schema";

export type ProductCard = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  price: number;
  compareAtPrice: number | null;
  art: string;
  categoryName: string | null;
  colors: { name: string; hex: string }[];
  totalStock: number;
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  colors?: string[];
  inStock?: boolean;
  sort?: "featured" | "newest" | "price-asc" | "price-desc";
  page?: number;
};

export const PAGE_SIZE = 12;

export async function getCategories() {
  const db = await getDb();
  return db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      count: sql<number>`(select count(*)::int from products p where p.category_id = "categories"."id" and p.active)`,
    })
    .from(categories)
    .orderBy(asc(categories.position), asc(categories.name));
}

export async function getCategoryBySlug(slug: string) {
  const db = await getDb();
  const [row] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return row ?? null;
}

async function hydrateCards(rows: { id: number; slug: string; name: string; tagline: string; price: number; compareAtPrice: number | null; art: string; categoryName: string | null }[]): Promise<ProductCard[]> {
  if (rows.length === 0) return [];
  const db = await getDb();
  const vs = await db
    .select({ productId: variants.productId, colorName: variants.colorName, colorHex: variants.colorHex, stock: variants.stock })
    .from(variants)
    .where(inArray(variants.productId, rows.map((r) => r.id)))
    .orderBy(asc(variants.position));
  return rows.map((r) => {
    const own = vs.filter((v) => v.productId === r.id);
    const colors = [...new Map(own.map((v) => [v.colorName, { name: v.colorName, hex: v.colorHex }])).values()];
    return { ...r, colors, totalStock: own.reduce((s, v) => s + v.stock, 0) };
  });
}

const cardColumns = {
  id: products.id,
  slug: products.slug,
  name: products.name,
  tagline: products.tagline,
  price: products.price,
  compareAtPrice: products.compareAtPrice,
  art: products.art,
  categoryName: categories.name,
};

export async function listProducts(filters: CatalogFilters) {
  const db = await getDb();
  const where: SQL[] = [eq(products.active, true)];
  if (filters.q) {
    const term = `%${filters.q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`;
    where.push(or(ilike(products.name, term), ilike(products.tagline, term), ilike(products.description, term), ilike(categories.name, term))!);
  }
  if (filters.category) where.push(eq(categories.slug, filters.category));
  if (filters.min != null) where.push(gte(products.price, filters.min));
  if (filters.max != null) where.push(lte(products.price, filters.max));
  if (filters.colors?.length) {
    where.push(exists(db.select({ one: sql`1` }).from(variants).where(and(eq(variants.productId, products.id), inArray(variants.colorName, filters.colors)))));
  }
  if (filters.inStock) {
    where.push(exists(db.select({ one: sql`1` }).from(variants).where(and(eq(variants.productId, products.id), sql`${variants.stock} > 0`))));
  }
  const order =
    filters.sort === "price-asc" ? [asc(products.price)]
    : filters.sort === "price-desc" ? [desc(products.price)]
    : filters.sort === "newest" ? [desc(products.createdAt)]
    : [desc(products.featured), asc(categories.position), asc(products.id)];

  const page = Math.max(1, filters.page ?? 1);
  const base = db.select(cardColumns).from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(and(...where));
  const [rows, [{ total }]] = await Promise.all([
    base.orderBy(...order).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ total: sql<number>`count(*)::int` }).from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(and(...where)),
  ]);
  return { items: await hydrateCards(rows), total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getFeaturedProducts(limit = 4) {
  const db = await getDb();
  const rows = await db
    .select(cardColumns)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.active, true), eq(products.featured, true)))
    .orderBy(asc(products.id))
    .limit(limit);
  return hydrateCards(rows);
}

export async function getRelatedProducts(productId: number, categoryId: number | null, limit = 4) {
  const db = await getDb();
  const rows = await db
    .select(cardColumns)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.active, true), sql`${products.id} <> ${productId}`))
    .orderBy(sql`case when ${products.categoryId} = ${categoryId ?? -1} then 0 else 1 end`, desc(products.featured), asc(products.id))
    .limit(limit);
  return hydrateCards(rows);
}

export async function getAvailableColors() {
  const db = await getDb();
  return db
    .selectDistinctOn([variants.colorName], { name: variants.colorName, hex: variants.colorHex })
    .from(variants)
    .innerJoin(products, eq(products.id, variants.productId))
    .where(eq(products.active, true))
    .orderBy(variants.colorName);
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  const product = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.active, true)),
    with: {
      category: true,
      images: { orderBy: asc(productImages.position) },
      variants: { orderBy: asc(variants.position) },
    },
  });
  return product ?? null;
}

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

/** Precios y stock actuales para las líneas del carrito (nunca se confía en el precio del navegador). */
export async function getCartLines(variantIds: number[]) {
  if (variantIds.length === 0) return [];
  const db = await getDb();
  return db
    .select({
      variantId: variants.id,
      sku: variants.sku,
      colorName: variants.colorName,
      colorHex: variants.colorHex,
      size: variants.size,
      stock: variants.stock,
      productId: products.id,
      slug: products.slug,
      name: products.name,
      price: products.price,
      art: products.art,
      active: products.active,
    })
    .from(variants)
    .innerJoin(products, eq(products.id, variants.productId))
    .where(inArray(variants.id, variantIds));
}

export async function getAllProductSlugs() {
  const db = await getDb();
  return db.select({ slug: products.slug, updatedAt: products.updatedAt }).from(products).where(eq(products.active, true));
}
