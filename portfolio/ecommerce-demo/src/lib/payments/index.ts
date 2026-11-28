import "server-only";
import { demoProvider } from "./demo";
import { mercadoPagoProvider } from "./mercadopago";
import { stripeProvider } from "./stripe";
import type { PaymentProvider } from "./types";

export type { PaymentProvider, PaymentResult, DemoScenario } from "./types";

/** Proveedor activo. Sin configuración explícita y credenciales, siempre "demo". */
export function getPaymentProvider(): PaymentProvider {
  const id = process.env.PAYMENT_PROVIDER;
  if (id === "mercadopago" && process.env.MERCADOPAGO_ACCESS_TOKEN) return mercadoPagoProvider;
  if (id === "stripe" && process.env.STRIPE_SECRET_KEY) return stripeProvider;
  return demoProvider;
}
