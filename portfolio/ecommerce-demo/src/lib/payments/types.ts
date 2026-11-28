/**
 * Arquitectura de pagos. Cada proveedor implementa esta interfaz y se elige con
 * PAYMENT_PROVIDER (demo | mercadopago | stripe). La tienda nunca recibe ni guarda
 * datos de tarjeta: en producción los capturan los checkouts alojados del proveedor.
 */
export type PaymentOrder = {
  id: number;
  number: string;
  total: number; // ARS enteros
  email: string;
  publicToken: string;
  items: { title: string; quantity: number; unitPrice: number }[];
};

export type PaymentResult =
  /** El pago se resolvió en el momento (modo demo). */
  | { kind: "resolved"; status: "approved" | "rejected"; reference: string; message: string }
  /** El cliente debe completar el pago en el sitio del proveedor (Mercado Pago / Stripe Checkout). */
  | { kind: "redirect"; url: string; reference: string };

export type DemoScenario = "approve" | "reject";

export interface PaymentProvider {
  readonly id: "demo" | "mercadopago" | "stripe";
  readonly label: string;
  createPayment(order: PaymentOrder, ctx: { demoScenario?: DemoScenario; baseUrl: string }): Promise<PaymentResult>;
  /** Webhook del proveedor → estado normalizado del pago. */
  parseWebhook?(request: Request): Promise<{ orderNumber: string; status: "approved" | "rejected" | "pending"; reference: string } | null>;
}
