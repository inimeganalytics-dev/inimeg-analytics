import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/db";
import { orderItems, orders, payments, products, users, variants, type OrderStatus } from "@/db/schema";
import { shippingFor, variantLabel } from "./format";
import { getPaymentProvider } from "./payments";
import type { CheckoutInput } from "./validation";

export class OrderError extends Error {}

export type PlaceOrderResult =
  | { ok: true; token: string; redirectUrl?: string }
  | { ok: false; error: string; paymentRejected?: boolean };

async function baseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3002";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Crea el pedido de forma transaccional: re-calcula precios en el servidor, bloquea las
 * variantes (SELECT … FOR UPDATE), descuenta stock y registra el pedido como "pendiente".
 * Luego cobra con el proveedor activo; si el pago se rechaza, el pedido se cancela y el
 * stock vuelve al inventario en otra transacción.
 */
export async function placeOrder(input: CheckoutInput, currentUserId: number | null): Promise<PlaceOrderResult> {
  const db = await getDb();
  const provider = getPaymentProvider();
  const merged = new Map<number, number>();
  for (const i of input.items) merged.set(i.variantId, Math.min(10, (merged.get(i.variantId) ?? 0) + i.quantity));

  let created: { id: number; number: string; token: string; total: number; lines: { title: string; quantity: number; unitPrice: number }[] };
  try {
    created = await db.transaction(async (tx) => {
      const rows = await tx
        .select({ id: variants.id, sku: variants.sku, stock: variants.stock, colorName: variants.colorName, size: variants.size, name: products.name, price: products.price, active: products.active })
        .from(variants)
        .innerJoin(products, eq(products.id, variants.productId))
        .where(inArray(variants.id, [...merged.keys()]))
        .for("update", { of: variants });

      const lines = [...merged.entries()].map(([variantId, quantity]) => {
        const v = rows.find((r) => r.id === variantId);
        if (!v || !v.active) throw new OrderError("Uno de los productos ya no está disponible. Revisá tu carrito.");
        if (v.stock < quantity) throw new OrderError(`Stock insuficiente para ${v.name} (${variantLabel(v)}). Disponibles: ${v.stock}.`);
        return { ...v, quantity };
      });

      let userId = currentUserId;
      if (!userId) {
        const [existing] = await tx.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
        userId = existing
          ? existing.id
          : (await tx.insert(users).values({ email: input.email, name: input.fullName, phone: input.phone }).returning({ id: users.id }))[0].id;
      }

      const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
      const shipping = shippingFor(subtotal);
      const token = randomBytes(16).toString("hex");
      const [order] = await tx
        .insert(orders)
        .values({
          number: `tmp-${token}`,
          publicToken: token,
          userId,
          status: "pending",
          email: input.email,
          fullName: input.fullName,
          phone: input.phone,
          address: input.address,
          city: input.city,
          province: input.province,
          postalCode: input.postalCode.toUpperCase(),
          notes: input.notes || null,
          subtotal,
          shipping,
          total: subtotal + shipping,
        })
        .returning({ id: orders.id, total: orders.total });
      const number = `PL-${String(1000 + order.id).padStart(6, "0")}`;
      await tx.update(orders).set({ number }).where(eq(orders.id, order.id));
      await tx.insert(orderItems).values(
        lines.map((l) => ({ orderId: order.id, variantId: l.id, productName: l.name, variantLabel: variantLabel(l), sku: l.sku, unitPrice: l.price, quantity: l.quantity })),
      );
      for (const l of lines) {
        const updated = await tx
          .update(variants)
          .set({ stock: sql`${variants.stock} - ${l.quantity}` })
          .where(and(eq(variants.id, l.id), sql`${variants.stock} >= ${l.quantity}`))
          .returning({ id: variants.id });
        if (updated.length === 0) throw new OrderError(`Stock insuficiente para ${l.name}.`);
      }
      return { id: order.id, number, token, total: order.total, lines: lines.map((l) => ({ title: `${l.name} (${variantLabel(l)})`, quantity: l.quantity, unitPrice: l.price })) };
    });
  } catch (err) {
    if (err instanceof OrderError) return { ok: false, error: err.message };
    console.error("[checkout] error al crear el pedido", err);
    return { ok: false, error: "No pudimos crear tu pedido. Intentá nuevamente en unos segundos." };
  }

  try {
    const result = await provider.createPayment(
      { id: created.id, number: created.number, total: created.total, email: input.email, publicToken: created.token, items: created.lines },
      { demoScenario: input.demoScenario, baseUrl: await baseUrl() },
    );
    if (result.kind === "redirect") {
      await db.insert(payments).values({ orderId: created.id, provider: provider.id, status: "pending", amount: created.total, providerReference: result.reference });
      return { ok: true, token: created.token, redirectUrl: result.url };
    }
    if (result.status === "approved") {
      await db.transaction(async (tx) => {
        await tx.update(orders).set({ status: "paid", updatedAt: new Date() }).where(eq(orders.id, created.id));
        await tx.insert(payments).values({ orderId: created.id, provider: provider.id, status: "approved", amount: created.total, providerReference: result.reference, message: result.message });
      });
      return { ok: true, token: created.token };
    }
    await cancelOrder(created.id, { provider: provider.id, reference: result.reference, message: result.message });
    return { ok: false, error: `${result.message} No se realizó ningún cargo. Probá con otra tarjeta de prueba.`, paymentRejected: true };
  } catch (err) {
    console.error("[checkout] error del proveedor de pagos", err);
    await cancelOrder(created.id, { provider: provider.id, reference: null, message: "Error de comunicación con el proveedor" });
    return { ok: false, error: "El proveedor de pagos no respondió. No se realizó ningún cargo." };
  }
}

/** Cancela un pedido y devuelve su stock (idempotente: si ya estaba cancelado, no hace nada). */
export async function cancelOrder(orderId: number, payment?: { provider: string; reference: string | null; message: string }) {
  const db = await getDb();
  await db.transaction(async (tx) => {
    const [order] = await tx.select({ status: orders.status, total: orders.total }).from(orders).where(eq(orders.id, orderId)).for("update");
    if (!order || order.status === "cancelled") return;
    const items = await tx.select({ variantId: orderItems.variantId, quantity: orderItems.quantity }).from(orderItems).where(eq(orderItems.orderId, orderId));
    for (const i of items) {
      if (i.variantId) await tx.update(variants).set({ stock: sql`${variants.stock} + ${i.quantity}` }).where(eq(variants.id, i.variantId));
    }
    await tx.update(orders).set({ status: "cancelled", updatedAt: new Date() }).where(eq(orders.id, orderId));
    if (payment) {
      await tx.insert(payments).values({ orderId, provider: payment.provider, status: "rejected", amount: order.total, providerReference: payment.reference, message: payment.message });
    } else if (order.status !== "pending") {
      await tx.update(payments).set({ status: "refunded", message: "Reintegro registrado al cancelar (demo)" }).where(and(eq(payments.orderId, orderId), eq(payments.status, "approved")));
    }
  });
}

export async function setOrderStatus(orderId: number, status: OrderStatus) {
  if (status === "cancelled") return cancelOrder(orderId);
  const db = await getDb();
  const [current] = await db.select({ status: orders.status }).from(orders).where(eq(orders.id, orderId));
  if (!current) throw new OrderError("Pedido inexistente");
  if (current.status === "cancelled") throw new OrderError("Un pedido cancelado no puede reactivarse: su stock ya fue devuelto.");
  await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, orderId));
}
