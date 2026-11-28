"use server";

import { getCurrentUser } from "@/lib/auth";
import { getCartLines } from "@/lib/data/store";
import { placeOrder, type PlaceOrderResult } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { cartItemsSchema, checkoutSchema, fieldErrors, type FieldErrors } from "@/lib/validation";

export type QuotedLine = {
  variantId: number;
  slug: string;
  name: string;
  variant: string;
  colorHex: string;
  art: string;
  price: number;
  stock: number;
  available: boolean;
};

/** Precios y stock actualizados para las líneas del carrito guardado en el navegador. */
export async function quoteCart(variantIds: number[]): Promise<QuotedLine[]> {
  const ids = [...new Set(variantIds.filter((n) => Number.isInteger(n) && n > 0))].slice(0, 50);
  const rows = await getCartLines(ids);
  return rows.map((r) => ({
    variantId: r.variantId,
    slug: r.slug,
    name: r.name,
    variant: [r.colorName, r.size].filter(Boolean).join(" · "),
    colorHex: r.colorHex,
    art: r.art,
    price: r.price,
    stock: r.stock,
    available: r.active && r.stock > 0,
  }));
}

export type CheckoutResult = PlaceOrderResult | { ok: false; error: string; fields: FieldErrors };

export async function checkoutAction(input: unknown): Promise<CheckoutResult> {
  if (!(await rateLimit("checkout", 12, 60_000))) return { ok: false, error: "Demasiados intentos seguidos. Esperá un minuto." };
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    if (fields.website) return { ok: false, error: "No pudimos procesar el formulario." };
    return { ok: false, error: fields.items ?? "Revisá los datos marcados.", fields };
  }
  if (!cartItemsSchema.safeParse(parsed.data.items).success) return { ok: false, error: "Tu carrito está vacío." };
  const user = await getCurrentUser();
  return placeOrder(parsed.data, user?.id ?? null);
}

export async function getCheckoutPrefill() {
  const user = await getCurrentUser();
  return user ? { email: user.email, fullName: user.name.replace(/\s*\(demo\)$/, "") } : null;
}
