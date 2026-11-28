import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { orders, payments } from "@/db/schema";
import { cancelOrder } from "@/lib/orders";
import { getPaymentProvider } from "@/lib/payments";

/**
 * Webhook de pagos (Mercado Pago / Stripe). En modo demo no se usa: los pagos se
 * resuelven en el momento. Cada adaptador valida la firma y normaliza el estado.
 */
export async function POST(request: Request) {
  const provider = getPaymentProvider();
  if (!provider.parseWebhook) return Response.json({ ok: false, error: "El proveedor activo no usa webhooks" }, { status: 404 });
  const event = await provider.parseWebhook(request);
  if (!event) return Response.json({ ok: true, ignored: true });

  const db = await getDb();
  const [order] = await db.select({ id: orders.id, status: orders.status }).from(orders).where(eq(orders.number, event.orderNumber)).limit(1);
  if (!order) return Response.json({ ok: false }, { status: 404 });
  if (event.status === "approved" && order.status === "pending") {
    await db.update(orders).set({ status: "paid", updatedAt: new Date() }).where(eq(orders.id, order.id));
    await db.update(payments).set({ status: "approved" }).where(eq(payments.providerReference, event.reference));
  } else if (event.status === "rejected") {
    await cancelOrder(order.id, { provider: provider.id, reference: event.reference, message: "Pago rechazado (webhook)" });
  }
  return Response.json({ ok: true });
}
