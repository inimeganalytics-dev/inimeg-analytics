import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { categories, orderItems, orders, payments, productImages, products, users, variants, type OrderStatus } from "@/db/schema";

const REVENUE_STATUSES: OrderStatus[] = ["paid", "preparing", "shipped", "delivered"];
export const LOW_STOCK = 5;

export async function getDashboard(days = 30) {
  const db = await getDb();
  const since = new Date(Date.now() - days * 86_400_000);
  const prevSince = new Date(Date.now() - 2 * days * 86_400_000);
  const revenueWhere = and(inArray(orders.status, REVENUE_STATUSES), gte(orders.createdAt, since));

  const [[current], [previous], byDay, [statusCounts], lowStock, top, recent, [{ customers }]] = await Promise.all([
    db.select({ revenue: sql<number>`coalesce(sum(${orders.total}),0)::int`, count: sql<number>`count(*)::int` }).from(orders).where(revenueWhere),
    db
      .select({ revenue: sql<number>`coalesce(sum(${orders.total}),0)::int`, count: sql<number>`count(*)::int` })
      .from(orders)
      .where(and(inArray(orders.status, REVENUE_STATUSES), gte(orders.createdAt, prevSince), lte(orders.createdAt, since))),
    db
      .select({
        day: sql<string>`to_char(date_trunc('day', ${orders.createdAt} at time zone 'America/Argentina/Buenos_Aires'), 'YYYY-MM-DD')`,
        revenue: sql<number>`sum(${orders.total})::int`,
        count: sql<number>`count(*)::int`,
      })
      .from(orders)
      .where(revenueWhere)
      .groupBy(sql`1`)
      .orderBy(sql`1`),
    db
      .select({
        pending: sql<number>`count(*) filter (where ${orders.status} = 'pending')::int`,
        toShip: sql<number>`count(*) filter (where ${orders.status} in ('paid','preparing'))::int`,
      })
      .from(orders),
    db
      .select({ id: variants.id, sku: variants.sku, colorName: variants.colorName, size: variants.size, stock: variants.stock, productId: products.id, name: products.name })
      .from(variants)
      .innerJoin(products, eq(products.id, variants.productId))
      .where(lte(variants.stock, LOW_STOCK))
      .orderBy(asc(variants.stock), asc(products.name))
      .limit(8),
    db
      .select({ name: orderItems.productName, units: sql<number>`sum(${orderItems.quantity})::int`, revenue: sql<number>`sum(${orderItems.quantity} * ${orderItems.unitPrice})::int` })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(revenueWhere)
      .groupBy(orderItems.productName)
      .orderBy(desc(sql`3`))
      .limit(5),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    db.select({ customers: sql<number>`count(*)::int` }).from(users).where(eq(users.role, "customer")),
  ]);

  // Serie diaria completa (incluye días sin ventas)
  const map = new Map(byDay.map((d) => [d.day, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 86_400_000);
    const key = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(d);
    return { day: key, revenue: map.get(key)?.revenue ?? 0, count: map.get(key)?.count ?? 0 };
  });

  return {
    revenue: current.revenue,
    orders: current.count,
    avgTicket: current.count ? Math.round(current.revenue / current.count) : 0,
    prevRevenue: previous.revenue,
    prevOrders: previous.count,
    pending: statusCounts.pending,
    toShip: statusCounts.toShip,
    customers,
    lowStock,
    top,
    recent,
    series,
  };
}

export async function adminListProducts(q?: string) {
  const db = await getDb();
  const where: SQL[] = [];
  if (q) where.push(or(ilike(products.name, `%${q}%`), ilike(products.slug, `%${q}%`))!);
  return db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      price: products.price,
      art: products.art,
      active: products.active,
      featured: products.featured,
      categoryName: categories.name,
      stock: sql<number>`coalesce((select sum(v.stock) from variants v where v.product_id = "products"."id"),0)::int`,
      variantCount: sql<number>`(select count(*) from variants v where v.product_id = "products"."id")::int`,
      color: sql<string>`(select v.color_hex from variants v where v.product_id = "products"."id" order by v.position limit 1)`,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(where.length ? and(...where) : undefined)
    .orderBy(asc(categories.position), asc(products.name));
}

export async function adminGetProduct(id: number) {
  const db = await getDb();
  return (
    (await db.query.products.findFirst({
      where: eq(products.id, id),
      with: { variants: { orderBy: asc(variants.position) }, images: { orderBy: asc(productImages.position) } },
    })) ?? null
  );
}

export async function adminListCategories() {
  const db = await getDb();
  return db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      position: categories.position,
      count: sql<number>`(select count(*) from products p where p.category_id = "categories"."id")::int`,
    })
    .from(categories)
    .orderBy(asc(categories.position));
}

export async function adminListOrders({ status, q }: { status?: OrderStatus; q?: string }) {
  const db = await getDb();
  const where: SQL[] = [];
  if (status) where.push(eq(orders.status, status));
  if (q) where.push(or(ilike(orders.number, `%${q}%`), ilike(orders.email, `%${q}%`), ilike(orders.fullName, `%${q}%`))!);
  return db
    .select({
      id: orders.id,
      number: orders.number,
      status: orders.status,
      fullName: orders.fullName,
      email: orders.email,
      total: orders.total,
      createdAt: orders.createdAt,
      items: sql<number>`(select coalesce(sum(oi.quantity),0) from order_items oi where oi.order_id = "orders"."id")::int`,
    })
    .from(orders)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(200);
}

export async function adminGetOrder(id: number) {
  const db = await getDb();
  return (
    (await db.query.orders.findFirst({
      where: eq(orders.id, id),
      with: { items: { orderBy: asc(orderItems.id) }, payments: { orderBy: desc(payments.createdAt) }, user: { columns: { id: true, name: true, passwordHash: true } } },
    })) ?? null
  );
}

export async function adminListCustomers(q?: string) {
  const db = await getDb();
  const where: SQL[] = [eq(users.role, "customer")];
  if (q) where.push(or(ilike(users.name, `%${q}%`), ilike(users.email, `%${q}%`))!);
  const spent = sql<number>`coalesce((select sum(o.total) from orders o where o.user_id = "users"."id" and o.status in ('paid','preparing','shipped','delivered')),0)::int`;
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      registered: sql<boolean>`${users.passwordHash} is not null`,
      orders: sql<number>`(select count(*) from orders o where o.user_id = "users"."id")::int`,
      spent,
      lastOrder: sql<string | null>`(select max(o.created_at) from orders o where o.user_id = "users"."id")`,
    })
    .from(users)
    .where(and(...where))
    .orderBy(desc(spent));
}

export async function adminGetCustomer(id: number) {
  const db = await getDb();
  const customer = await db.query.users.findFirst({
    where: and(eq(users.id, id), eq(users.role, "customer")),
    with: { orders: { orderBy: desc(orders.createdAt) } },
  });
  if (!customer) return null;
  const { passwordHash, ...rest } = customer;
  return { ...rest, registered: passwordHash !== null };
}
