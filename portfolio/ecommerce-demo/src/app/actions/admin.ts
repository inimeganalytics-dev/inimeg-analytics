"use server";

import { and, eq, inArray, notInArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { getDb } from "@/db";
import { categories, productImages, products, variants, type OrderStatus } from "@/db/schema";
import { artViews } from "@/db/catalog-data";
import { requireAdmin } from "@/lib/auth";
import { OrderError, setOrderStatus } from "@/lib/orders";
import { categoryInputSchema, fieldErrors, ORDER_STATUSES, productInputSchema, type FieldErrors } from "@/lib/validation";

export type ActionResult = { ok: true; id?: number; message?: string } | { ok: false; error: string; fields?: FieldErrors };

function isUniqueViolation(err: unknown, constraint?: string) {
  const e = err as { code?: string; constraint?: string; cause?: { code?: string; constraint?: string } };
  const code = e?.code ?? e?.cause?.code;
  const name = e?.constraint ?? e?.cause?.constraint ?? String((err as Error)?.message ?? "") + String((e?.cause as Error)?.message ?? "");
  return code === "23505" && (!constraint || name.includes(constraint));
}

export async function saveProductAction(id: number | null, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Revisá los campos marcados.", fields: fieldErrors(parsed.error) };
  const { variants: vs, ...data } = parsed.data;
  const db = await getDb();
  try {
    const productId = await db.transaction(async (tx) => {
      let pid: number;
      if (id) {
        const [row] = await tx.update(products).set({ ...data, updatedAt: new Date() }).where(eq(products.id, id)).returning({ id: products.id });
        if (!row) throw new OrderError("El producto ya no existe.");
        pid = row.id;
      } else {
        const [row] = await tx.insert(products).values(data).returning({ id: products.id });
        pid = row.id;
        await tx.insert(productImages).values(artViews.map((v, position) => ({ productId: pid, src: `art:${v}`, alt: `${data.name} — vista ${v}`, position })));
      }
      const keepIds = vs.map((v) => v.id).filter((n): n is number => !!n);
      await tx.delete(variants).where(and(eq(variants.productId, pid), keepIds.length ? notInArray(variants.id, keepIds) : undefined));
      for (const [position, v] of vs.entries()) {
        const values = { sku: v.sku, colorName: v.colorName, colorHex: v.colorHex.toUpperCase(), size: v.size || null, stock: v.stock, position };
        if (v.id) {
          const updated = await tx.update(variants).set(values).where(and(eq(variants.id, v.id), eq(variants.productId, pid))).returning({ id: variants.id });
          if (updated.length === 0) await tx.insert(variants).values({ ...values, productId: pid });
        } else {
          await tx.insert(variants).values({ ...values, productId: pid });
        }
      }
      return pid;
    });
    refresh();
    return { ok: true, id: productId, message: id ? "Producto actualizado." : "Producto creado." };
  } catch (err) {
    if (err instanceof OrderError) return { ok: false, error: err.message };
    if (isUniqueViolation(err, "products_slug")) return { ok: false, error: "Ya existe un producto con ese slug.", fields: { slug: "Slug en uso" } };
    if (isUniqueViolation(err, "variants_sku")) return { ok: false, error: "Algún SKU ya está en uso por otro producto.", fields: { variants: "SKU duplicado" } };
    if (isUniqueViolation(err)) return { ok: false, error: "Slug o SKU duplicado." };
    console.error("[admin] saveProduct", err);
    return { ok: false, error: "No se pudo guardar el producto." };
  }
}

export async function deleteProductAction(id: number): Promise<ActionResult> {
  await requireAdmin();
  const db = await getDb();
  // Los pedidos conservan nombre, SKU y precio de cada ítem (order_items.variant_id queda en null).
  await db.delete(products).where(eq(products.id, id));
  refresh();
  return { ok: true, message: "Producto eliminado." };
}

export async function updateStockAction(variantId: number, stock: number): Promise<ActionResult> {
  await requireAdmin();
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) return { ok: false, error: "Stock inválido" };
  const db = await getDb();
  await db.update(variants).set({ stock }).where(eq(variants.id, variantId));
  refresh();
  return { ok: true, message: "Stock actualizado." };
}

export async function saveCategoryAction(id: number | null, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = categoryInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Revisá los campos.", fields: fieldErrors(parsed.error) };
  const db = await getDb();
  try {
    if (id) await db.update(categories).set(parsed.data).where(eq(categories.id, id));
    else await db.insert(categories).values(parsed.data);
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, error: "Ya existe una categoría con ese slug.", fields: { slug: "Slug en uso" } };
    throw err;
  }
  refresh();
  return { ok: true, message: id ? "Categoría actualizada." : "Categoría creada." };
}

export async function deleteCategoryAction(id: number): Promise<ActionResult> {
  await requireAdmin();
  const db = await getDb();
  await db.delete(categories).where(eq(categories.id, id)); // los productos quedan "sin categoría"
  refresh();
  return { ok: true, message: "Categoría eliminada." };
}

export async function updateOrderStatusAction(orderId: number, status: string): Promise<ActionResult> {
  await requireAdmin();
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return { ok: false, error: "Estado inválido" };
  try {
    await setOrderStatus(orderId, status as OrderStatus);
  } catch (err) {
    if (err instanceof OrderError) return { ok: false, error: err.message };
    throw err;
  }
  refresh();
  return { ok: true, message: status === "cancelled" ? "Pedido cancelado y stock devuelto." : "Estado actualizado." };
}

export async function bulkActivateAction(ids: number[], active: boolean): Promise<ActionResult> {
  await requireAdmin();
  const db = await getDb();
  if (ids.length) await db.update(products).set({ active }).where(inArray(products.id, ids));
  refresh();
  return { ok: true };
}
