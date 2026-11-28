import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import * as schema from "./schema";
import { artViews, seedCategories, seedProducts } from "./catalog-data";
import { shippingFor } from "../lib/format";

type Database = PgliteDatabase<typeof schema>;

// Credenciales de DEMOSTRACIÓN (documentadas en el README). No son reales.
export const DEMO_ADMIN = { email: "admin@plano.demo", password: "PlanoAdmin2026!", name: "Admin Plano (demo)" };
export const DEMO_CUSTOMER = { email: "cliente@plano.demo", password: "PlanoCliente2026!", name: "Lucía Ferreyra (demo)" };

const FICTIONAL_CUSTOMERS = [
  ["Tomás Aguirre", "Córdoba", "Córdoba"],
  ["Valentina Ríos", "Rosario", "Santa Fe"],
  ["Martín Sosa", "CABA", "Ciudad Autónoma de Buenos Aires"],
  ["Camila Benítez", "Mendoza", "Mendoza"],
  ["Joaquín Paz", "La Plata", "Buenos Aires"],
  ["Sofía Medina", "Mar del Plata", "Buenos Aires"],
  ["Agustín Romero", "Neuquén", "Neuquén"],
  ["Julieta Castro", "Salta", "Salta"],
  ["Nicolás Herrera", "CABA", "Ciudad Autónoma de Buenos Aires"],
  ["Florencia Díaz", "San Miguel de Tucumán", "Tucumán"],
  ["Mateo Giménez", "Bahía Blanca", "Buenos Aires"],
] as const;

function prng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slugToCode(slug: string) {
  return slug
    .split("-")
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}


export async function seedDatabase(db: Database) {
  const rand = prng(20261126);
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];

  await db.transaction(async (tx) => {
    const [adminHash, customerHash] = await Promise.all([
      bcrypt.hash(DEMO_ADMIN.password, 10),
      bcrypt.hash(DEMO_CUSTOMER.password, 10),
    ]);

    const now = Date.now();
    const day = 86_400_000;

    await tx.insert(schema.users).values({ email: DEMO_ADMIN.email, name: DEMO_ADMIN.name, passwordHash: adminHash, role: "admin" });
    const [demoCustomer] = await tx
      .insert(schema.users)
      .values({ email: DEMO_CUSTOMER.email, name: DEMO_CUSTOMER.name, passwordHash: customerHash, phone: "+54 11 5555-0100", createdAt: new Date(now - 40 * day) })
      .returning();

    const customers = [
      { user: demoCustomer, city: "CABA", province: "Ciudad Autónoma de Buenos Aires" },
    ];
    for (const [i, [name, city, province]] of FICTIONAL_CUSTOMERS.entries()) {
      const email = `${name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".")}@example.com`;
      const [u] = await tx
        .insert(schema.users)
        .values({ email, name, phone: `+54 9 11 5555-01${String(i + 10).padStart(2, "0")}`, createdAt: new Date(now - (35 - i) * day) })
        .returning();
      customers.push({ user: u, city, province });
    }

    const catIds = new Map<string, number>();
    for (const [position, c] of seedCategories.entries()) {
      const [row] = await tx.insert(schema.categories).values({ ...c, position }).returning();
      catIds.set(c.slug, row.id);
    }

    const allVariants: { id: number; price: number; productName: string; label: string; sku: string }[] = [];
    for (const [pi, p] of seedProducts.entries()) {
      const [prod] = await tx
        .insert(schema.products)
        .values({
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          description: p.description,
          details: p.details.join("\n"),
          categoryId: catIds.get(p.category)!,
          price: p.price,
          compareAtPrice: p.compareAtPrice ?? null,
          art: p.art,
          featured: p.featured ?? false,
          createdAt: new Date(now - (60 - pi * 3) * day),
        })
        .returning();
      await tx.insert(schema.productImages).values(
        artViews.map((v, position) => ({ productId: prod.id, src: `art:${v}`, alt: `${p.name} — vista ${v}`, position })),
      );
      const code = slugToCode(p.slug);
      const rows = await tx
        .insert(schema.variants)
        .values(
          p.variants.map((v, position) => ({
            productId: prod.id,
            sku: `PL-${code}-${String(position + 1).padStart(2, "0")}`,
            colorName: v.color,
            colorHex: v.hex,
            size: v.size ?? null,
            stock: v.stock,
            position,
          })),
        )
        .returning();
      for (const r of rows) {
        allVariants.push({ id: r.id, price: p.price, productName: p.name, label: [r.colorName, r.size].filter(Boolean).join(" · "), sku: r.sku });
      }
    }

    // Historial de pedidos ficticios de los últimos 60 días (el dashboard compara 30 vs. 30 previos).
    const statuses: schema.OrderStatus[] = ["delivered", "delivered", "delivered", "shipped", "shipped", "preparing", "paid", "paid", "pending", "cancelled"];
    // Fechas ordenadas para que la numeración de pedidos sea cronológica.
    const timestamps = Array.from({ length: 84 }, (_, i) => {
      const daysAgo = i < 30 ? 30 + Math.floor(rand() * 30) : Math.floor(rand() * 30);
      return now - daysAgo * day - Math.floor(rand() * day);
    }).sort((a, b) => a - b);
    for (let n = 1; n <= timestamps.length; n++) {
      const createdAt = new Date(timestamps[n - 1]);
      const daysAgo = Math.floor((now - timestamps[n - 1]) / day);
      // los pedidos recientes todavía no fueron entregados
      let status = pick(statuses);
      if (daysAgo < 3 && (status === "delivered" || status === "shipped")) status = "paid";
      const c = n % 5 === 0 ? customers[0] : pick(customers);
      const lines = Array.from({ length: 1 + Math.floor(rand() * 3) }, () => pick(allVariants));
      const unique = [...new Map(lines.map((l) => [l.id, l])).values()];
      const items = unique.map((v) => ({ ...v, quantity: 1 + (rand() < 0.2 ? 1 : 0) }));
      const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const shipping = shippingFor(subtotal);
      const [order] = await tx
        .insert(schema.orders)
        .values({
          number: `PL-${String(1000 + n).padStart(6, "0")}`,
          publicToken: randomBytes(16).toString("hex"),
          userId: c.user.id,
          status,
          email: c.user.email,
          fullName: c.user.name,
          phone: c.user.phone ?? "+54 11 5555-0000",
          address: `Calle Ficticia ${100 + Math.floor(rand() * 4000)}`,
          city: c.city,
          province: c.province,
          postalCode: String(1000 + Math.floor(rand() * 8000)),
          subtotal,
          shipping,
          total: subtotal + shipping,
          createdAt,
          updatedAt: createdAt,
        })
        .returning();
      await tx.insert(schema.orderItems).values(
        items.map((i) => ({ orderId: order.id, variantId: i.id, productName: i.productName, variantLabel: i.label, sku: i.sku, unitPrice: i.price, quantity: i.quantity })),
      );
      await tx.insert(schema.payments).values({
        orderId: order.id,
        provider: "demo",
        status: status === "pending" ? "pending" : status === "cancelled" ? "rejected" : "approved",
        amount: subtotal + shipping,
        providerReference: `demo_${randomBytes(6).toString("hex")}`,
        message: "Pago de prueba (modo demostración)",
        createdAt,
      });
    }
  });
}
