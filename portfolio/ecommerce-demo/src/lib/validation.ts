import { z } from "zod";
import { PROVINCES } from "./format";

// Esquemas compartidos entre cliente y servidor.
const trimmed = (min: number, max: number, msg: string) => z.string().trim().min(min, msg).max(max, `Máximo ${max} caracteres`);

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email("Ingresá un email válido")).pipe(z.string().max(160));

export const shippingSchema = z.object({
  email: emailSchema,
  fullName: trimmed(3, 80, "Ingresá tu nombre y apellido"),
  phone: z.string().trim().regex(/^[+\d][\d\s()-]{7,20}$/, "Ingresá un teléfono válido"),
  address: trimmed(5, 120, "Ingresá calle y número"),
  city: trimmed(2, 60, "Ingresá la ciudad"),
  province: z.enum(PROVINCES, { message: "Elegí una provincia" }),
  postalCode: z.string().trim().regex(/^([A-Za-z]\d{4}[A-Za-z]{3}|\d{4})$/, "Código postal inválido (ej.: 1425 o C1425ABC)"),
  notes: z.string().trim().max(300, "Máximo 300 caracteres").optional().or(z.literal("")),
});

export const cartItemsSchema = z
  .array(z.object({ variantId: z.number().int().positive(), quantity: z.number().int().min(1).max(10) }))
  .min(1, "Tu carrito está vacío")
  .max(30);

export const checkoutSchema = shippingSchema.extend({
  items: cartItemsSchema,
  demoScenario: z.enum(["approve", "reject"]).optional(),
  website: z.string().max(0).optional(), // honeypot
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Ingresá tu contraseña").max(200),
});

export const registerSchema = z
  .object({
    name: trimmed(3, 80, "Ingresá tu nombre"),
    email: emailSchema,
    password: z
      .string()
      .min(8, "Mínimo 8 caracteres")
      .max(100)
      .regex(/[A-Za-z]/, "Incluí al menos una letra")
      .regex(/\d/, "Incluí al menos un número"),
    confirm: z.string(),
    website: z.string().max(0).optional(),
  })
  .refine((d) => d.password === d.confirm, { message: "Las contraseñas no coinciden", path: ["confirm"] });

const slug = z.string().trim().min(2, "Mínimo 2 caracteres").max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Solo minúsculas, números y guiones");

export const variantInputSchema = z.object({
  id: z.number().int().positive().optional(),
  sku: z.string().trim().min(3, "SKU requerido").max(40).regex(/^[A-Z0-9-]+$/, "SKU: mayúsculas, números y guiones"),
  colorName: trimmed(2, 40, "Color requerido"),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Hex inválido"),
  size: z.string().trim().max(40).optional().or(z.literal("")),
  stock: z.number().int().min(0, "Stock ≥ 0").max(100000),
});

export const ART_KINDS = ["mat", "stand", "riser", "dock", "keyboard", "wristrest", "lamp", "lightbar", "tray", "pencup", "drawer", "clips", "cable", "raceway"] as const;

export const productInputSchema = z
  .object({
    name: trimmed(2, 80, "Nombre requerido"),
    slug,
    tagline: z.string().trim().max(120),
    description: z.string().trim().max(2000),
    details: z.string().trim().max(1000),
    categoryId: z.number().int().positive().nullable(),
    price: z.number().int().min(1, "Precio mayor a 0").max(100_000_000),
    compareAtPrice: z.number().int().positive().nullable(),
    art: z.enum(ART_KINDS),
    active: z.boolean(),
    featured: z.boolean(),
    variants: z.array(variantInputSchema).min(1, "Agregá al menos una variante").max(50),
  })
  .refine((p) => p.compareAtPrice == null || p.compareAtPrice > p.price, { message: "El precio anterior debe ser mayor al precio actual", path: ["compareAtPrice"] })
  .refine((p) => new Set(p.variants.map((v) => v.sku)).size === p.variants.length, { message: "Hay SKUs repetidos", path: ["variants"] });
export type ProductInput = z.infer<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  name: trimmed(2, 60, "Nombre requerido"),
  slug,
  description: z.string().trim().max(400),
  position: z.number().int().min(0).max(999),
});

export const ORDER_STATUSES = ["pending", "paid", "preparing", "shipped", "delivered", "cancelled"] as const;

export type FieldErrors = Record<string, string>;
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
