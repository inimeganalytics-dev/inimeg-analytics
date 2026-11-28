import { randomBytes } from "node:crypto";
import type { PaymentProvider } from "./types";

/**
 * Proveedor de DEMOSTRACIÓN. No procesa dinero ni recibe números de tarjeta:
 * el navegador solo envía el escenario elegido ("approve" | "reject"), derivado
 * de las tarjetas de prueba públicas que se muestran en el checkout.
 */
export const demoProvider: PaymentProvider = {
  id: "demo",
  label: "Pago de prueba (sin dinero real)",
  async createPayment(order, { demoScenario }) {
    await new Promise((r) => setTimeout(r, 600)); // latencia simulada de la pasarela
    const reference = `demo_${randomBytes(6).toString("hex")}`;
    if (demoScenario === "reject") {
      return { kind: "resolved", status: "rejected", reference, message: "Pago rechazado por el emisor (tarjeta de prueba de rechazo)." };
    }
    return { kind: "resolved", status: "approved", reference, message: `Pago de prueba aprobado para el pedido ${order.number}.` };
  },
};
