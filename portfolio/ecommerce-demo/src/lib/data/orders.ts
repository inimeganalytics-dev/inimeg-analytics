import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orderItems, orders, payments } from "@/db/schema";

export async function getOrderByToken(token: string) {
  if (!/^[a-f0-9]{32}$/.test(token)) return null;
  const db = await getDb();
  const order = await db.query.orders.findFirst({
    where: eq(orders.publicToken, token),
    with: { items: { orderBy: asc(orderItems.id) }, payments: { orderBy: desc(payments.createdAt) } },
  });
  return order ?? null;
}

export async function getOrdersForUser(userId: number) {
  const db = await getDb();
  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    orderBy: desc(orders.createdAt),
    with: { items: true },
  });
}
