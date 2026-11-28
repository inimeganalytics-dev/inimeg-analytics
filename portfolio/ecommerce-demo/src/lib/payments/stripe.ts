import type { PaymentProvider } from "./types";

/**
 * Adaptador ESQUELETO para Stripe Checkout (clientes internacionales). Se activa con
 * PAYMENT_PROVIDER=stripe y STRIPE_SECRET_KEY (+ STRIPE_WEBHOOK_SECRET).
 *
 * Flujo previsto: crear una Checkout Session (mode=payment, metadata.order = number),
 * redirigir a session.url y confirmar con el evento checkout.session.completed,
 * verificando la firma del webhook. Stripe no admite ARS en todas las cuentas:
 * definir STRIPE_CURRENCY (p. ej. usd) y convertir el total antes de activarlo.
 */
export const stripeProvider: PaymentProvider = {
  id: "stripe",
  label: "Stripe",
  async createPayment(order, { baseUrl }) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("Falta STRIPE_SECRET_KEY");
    const body = new URLSearchParams({
      mode: "payment",
      success_url: `${baseUrl}/pedido/${order.publicToken}`,
      cancel_url: `${baseUrl}/checkout?pago=cancelado`,
      customer_email: order.email,
      "metadata[order]": order.number,
    });
    order.items.forEach((item, i) => {
      body.set(`line_items[${i}][quantity]`, String(item.quantity));
      body.set(`line_items[${i}][price_data][currency]`, process.env.STRIPE_CURRENCY ?? "ars");
      body.set(`line_items[${i}][price_data][unit_amount]`, String(item.unitPrice * 100));
      body.set(`line_items[${i}][price_data][product_data][name]`, item.title);
    });
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) throw new Error(`Stripe respondió ${res.status}`);
    const session = (await res.json()) as { id: string; url: string };
    return { kind: "redirect", url: session.url, reference: session.id };
  },
  async parseWebhook() {
    // TODO al activar: verificar Stripe-Signature con STRIPE_WEBHOOK_SECRET y
    // mapear checkout.session.completed / async_payment_failed.
    return null;
  },
};
