import type { PaymentProvider } from "./types";

/**
 * Adaptador ESQUELETO para Mercado Pago (Checkout Pro). Se activa con
 * PAYMENT_PROVIDER=mercadopago y MERCADOPAGO_ACCESS_TOKEN.
 *
 * Flujo previsto:
 *  1. createPayment → POST https://api.mercadopago.com/checkout/preferences con
 *     items, external_reference = order.number, back_urls y notification_url.
 *  2. Redirigir al init_point devuelto. El cliente paga en Mercado Pago.
 *  3. Mercado Pago llama a /api/payments/webhook → parseWebhook consulta
 *     GET /v1/payments/{id} y devuelve el estado normalizado.
 * No se envían ni se guardan datos de tarjeta en este servidor.
 */
export const mercadoPagoProvider: PaymentProvider = {
  id: "mercadopago",
  label: "Mercado Pago",
  async createPayment(order, { baseUrl }) {
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!token) throw new Error("Falta MERCADOPAGO_ACCESS_TOKEN");
    const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        external_reference: order.number,
        payer: { email: order.email },
        items: order.items.map((i) => ({ title: i.title, quantity: i.quantity, unit_price: i.unitPrice, currency_id: "ARS" })),
        back_urls: {
          success: `${baseUrl}/pedido/${order.publicToken}`,
          failure: `${baseUrl}/checkout?pago=rechazado`,
          pending: `${baseUrl}/pedido/${order.publicToken}`,
        },
        auto_return: "approved",
        notification_url: `${baseUrl}/api/payments/webhook`,
      }),
    });
    if (!res.ok) throw new Error(`Mercado Pago respondió ${res.status}`);
    const pref = (await res.json()) as { id: string; init_point: string };
    return { kind: "redirect", url: pref.init_point, reference: pref.id };
  },
  async parseWebhook() {
    // TODO al activar: validar la firma x-signature, consultar /v1/payments/{data.id}
    // y mapear status (approved | rejected | in_process) + external_reference.
    return null;
  },
};
