"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProductAction, saveProductAction } from "@/app/actions/admin";
import { ProductArt, type ArtView } from "@/components/art/product-art";
import { useToast } from "@/components/ui/toast";
import { ART_KINDS, fieldErrors, productInputSchema, type FieldErrors } from "@/lib/validation";
import { ConfirmButton } from "./delete-button";

type Variant = { key: string; id?: number; sku: string; colorName: string; colorHex: string; size: string; stock: number };
export type ProductFormValue = {
  name: string; slug: string; tagline: string; description: string; details: string;
  categoryId: number | null; price: number; compareAtPrice: number | null; art: (typeof ART_KINDS)[number];
  active: boolean; featured: boolean; variants: Omit<Variant, "key">[];
};

const ART_LABELS: Record<string, string> = { mat: "Desk mat", stand: "Soporte notebook", riser: "Elevador monitor", dock: "Dock teléfono", keyboard: "Teclado", wristrest: "Reposamuñecas", lamp: "Lámpara", lightbar: "Barra de luz", tray: "Bandeja", pencup: "Portalápices", drawer: "Cajón", clips: "Clips", cable: "Cable", raceway: "Riel pasacables" };
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
let keySeq = 0;
const newKey = () => `v${++keySeq}`;

export function ProductForm({ id, initial, categories }: { id: number | null; initial: ProductFormValue; categories: { id: number; name: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [v, setV] = useState(() => ({ ...initial, variants: initial.variants.map((x) => ({ ...x, size: x.size ?? "", key: newKey() })) as Variant[] }));
  const [slugTouched, setSlugTouched] = useState(!!id);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, start] = useTransition();
  const [preview, setPreview] = useState<ArtView>("hero");

  const set = <K extends keyof typeof v>(k: K, value: (typeof v)[K]) => setV((s) => ({ ...s, [k]: value }));
  const setVariant = (key: string, patch: Partial<Variant>) => setV((s) => ({ ...s, variants: s.variants.map((x) => (x.key === key ? { ...x, ...patch } : x)) }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...v, variants: v.variants.map((x) => ({ id: x.id, sku: x.sku, colorName: x.colorName, colorHex: x.colorHex, size: x.size, stock: x.stock })) };
    const parsed = productInputSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      toast.show("Revisá los campos marcados.", "error");
      return;
    }
    setErrors({});
    start(async () => {
      const res = await saveProductAction(id, parsed.data);
      if (!res.ok) {
        setErrors(res.fields ?? {});
        toast.show(res.error, "error");
        return;
      }
      toast.show(res.message ?? "Guardado");
      if (!id && res.id) router.replace(`/admin/productos/${res.id}`);
    });
  }

  const E = (k: string) => (errors[k] ? <p className="field-error">{errors[k]}</p> : null);
  const totalStock = v.variants.reduce((s, x) => s + (Number.isFinite(x.stock) ? x.stock : 0), 0);
  const color = /^#[0-9a-fA-F]{6}$/.test(v.variants[0]?.colorHex ?? "") ? v.variants[0].colorHex : "#2E2F2C";

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-semibold">Información</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="name">Nombre</label>
              <input id="name" className="field" value={v.name} aria-invalid={!!errors.name} onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} />
              {E("name")}
            </div>
            <div>
              <label className="field-label" htmlFor="slug">Slug (URL)</label>
              <input id="slug" className="field font-mono text-sm" value={v.slug} aria-invalid={!!errors.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
              {E("slug")}
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="tagline">Bajada</label>
            <input id="tagline" className="field" value={v.tagline} onChange={(e) => set("tagline", e.target.value)} />
            {E("tagline")}
          </div>
          <div>
            <label className="field-label" htmlFor="description">Descripción</label>
            <textarea id="description" rows={4} className="field" value={v.description} onChange={(e) => set("description", e.target.value)} />
            {E("description")}
          </div>
          <div>
            <label className="field-label" htmlFor="details">Especificaciones <span className="font-normal text-ink-3">(una por línea)</span></label>
            <textarea id="details" rows={4} className="field font-mono text-sm" value={v.details} onChange={(e) => set("details", e.target.value)} />
          </div>
        </section>

        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-semibold">Precio y organización</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="field-label" htmlFor="price">Precio (ARS)</label>
              <input id="price" type="number" min={1} step={100} inputMode="numeric" className="field tabular-nums" value={Number.isNaN(v.price) ? "" : v.price} aria-invalid={!!errors.price} onChange={(e) => set("price", e.target.valueAsNumber)} />
              {E("price")}
            </div>
            <div>
              <label className="field-label" htmlFor="compare">Precio anterior <span className="font-normal text-ink-3">(opcional)</span></label>
              <input id="compare" type="number" min={1} step={100} inputMode="numeric" className="field tabular-nums" value={v.compareAtPrice ?? ""} aria-invalid={!!errors.compareAtPrice} onChange={(e) => set("compareAtPrice", e.target.value ? e.target.valueAsNumber : null)} />
              {E("compareAtPrice")}
            </div>
            <div>
              <label className="field-label" htmlFor="category">Categoría</label>
              <select id="category" className="field" value={v.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value ? Number(e.target.value) : null)}>
                <option value="">Sin categoría</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold">Variantes e inventario</h2>
              <p className="text-sm text-ink-2">{v.variants.length} variantes · {totalStock} unidades</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setV((s) => ({ ...s, variants: [...s.variants, { key: newKey(), sku: `${(s.variants[0]?.sku ?? "PL-NEW-01").replace(/-\d+$/, "")}-${String(s.variants.length + 1).padStart(2, "0")}`, colorName: s.variants[0]?.colorName ?? "", colorHex: s.variants[0]?.colorHex ?? "#2E2F2C", size: "", stock: 0 }] }))}>
              + Agregar variante
            </button>
          </div>
          {errors.variants && <p className="field-error mb-3">{errors.variants}</p>}
          <div className="space-y-3">
            {v.variants.map((x, i) => (
              <fieldset key={x.key} className="grid grid-cols-2 gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1.1fr_1fr_auto_1fr_90px_auto] sm:items-end">
                <legend className="sr-only">Variante {i + 1}</legend>
                <div>
                  <label className="label-mono mb-1 block" htmlFor={`sku-${x.key}`}>SKU</label>
                  <input id={`sku-${x.key}`} className="field min-h-10 font-mono text-xs uppercase" value={x.sku} aria-invalid={!!errors[`variants.${i}.sku`]} onChange={(e) => setVariant(x.key, { sku: e.target.value.toUpperCase() })} />
                </div>
                <div>
                  <label className="label-mono mb-1 block" htmlFor={`color-${x.key}`}>Color</label>
                  <input id={`color-${x.key}`} className="field min-h-10" value={x.colorName} aria-invalid={!!errors[`variants.${i}.colorName`]} onChange={(e) => setVariant(x.key, { colorName: e.target.value })} />
                </div>
                <div>
                  <label className="label-mono mb-1 block" htmlFor={`hex-${x.key}`}>Hex</label>
                  <input id={`hex-${x.key}`} type="color" className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" value={/^#[0-9a-fA-F]{6}$/.test(x.colorHex) ? x.colorHex : "#000000"} onChange={(e) => setVariant(x.key, { colorHex: e.target.value })} />
                </div>
                <div>
                  <label className="label-mono mb-1 block" htmlFor={`size-${x.key}`}>Opción / tamaño</label>
                  <input id={`size-${x.key}`} className="field min-h-10" placeholder="—" value={x.size} onChange={(e) => setVariant(x.key, { size: e.target.value })} />
                </div>
                <div>
                  <label className="label-mono mb-1 block" htmlFor={`stock-${x.key}`}>Stock</label>
                  <input id={`stock-${x.key}`} type="number" min={0} inputMode="numeric" className={`field min-h-10 tabular-nums ${x.stock === 0 ? "text-danger" : ""}`} value={Number.isNaN(x.stock) ? "" : x.stock} aria-invalid={!!errors[`variants.${i}.stock`]} onChange={(e) => setVariant(x.key, { stock: e.target.valueAsNumber })} />
                </div>
                <button type="button" disabled={v.variants.length === 1} onClick={() => setV((s) => ({ ...s, variants: s.variants.filter((y) => y.key !== x.key) }))} className="h-10 rounded-lg px-2 text-sm text-ink-2 hover:bg-danger-soft hover:text-danger disabled:opacity-30" aria-label={`Quitar variante ${i + 1}`}>
                  Quitar
                </button>
                {["sku", "colorName", "colorHex", "stock"].map((f) => errors[`variants.${i}.${f}`] && <p key={f} className="field-error col-span-full">{errors[`variants.${i}.${f}`]}</p>)}
              </fieldset>
            ))}
          </div>
        </section>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-10 xl:self-start">
        <section className="card p-5">
          <h2 className="font-semibold">Publicación</h2>
          <label className="mt-4 flex items-center justify-between gap-3 text-sm"><span>Visible en la tienda</span><input type="checkbox" className="h-4 w-4 accent-plan" checked={v.active} onChange={(e) => set("active", e.target.checked)} /></label>
          <label className="mt-3 flex items-center justify-between gap-3 text-sm"><span>Destacado en la home</span><input type="checkbox" className="h-4 w-4 accent-plan" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} /></label>
          <div className="mt-6 flex flex-col gap-2">
            <button type="submit" className="btn btn-primary w-full" disabled={pending}>{pending ? "Guardando…" : id ? "Guardar cambios" : "Crear producto"}</button>
            {id && <Link href={`/producto/${v.slug}`} target="_blank" className="btn btn-ghost w-full">Ver en la tienda ↗</Link>}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="font-semibold">Imágenes</h2>
          <div className="mt-3 aspect-[4/3] overflow-hidden rounded-xl bg-paper-2">
            <ProductArt kind={v.art} color={color} view={preview} className="h-full w-full" title="Vista previa" />
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {(["hero", "scene", "detail", "plan"] as const).map((view) => (
              <button key={view} type="button" onClick={() => setPreview(view)} className={`aspect-[4/3] overflow-hidden rounded-lg ring-2 ${preview === view ? "ring-ink" : "ring-transparent"}`} aria-label={`Vista ${view}`}>
                <ProductArt kind={v.art} color={color} view={view} className="h-full w-full" title="" />
              </button>
            ))}
          </div>
          <label className="field-label mt-4" htmlFor="art">Ilustración</label>
          <select id="art" className="field" value={v.art} onChange={(e) => set("art", e.target.value as ProductFormValue["art"])}>
            {ART_KINDS.map((k) => <option key={k} value={k}>{ART_LABELS[k]}</option>)}
          </select>
          <p className="mt-2 text-xs text-ink-2">En el demo las imágenes son ilustraciones vectoriales generadas por código. La tabla <code>product_images</code> también acepta URLs (p. ej. Supabase Storage o Vercel Blob).</p>
        </section>
        {id && (
          <section className="card p-5">
            <h2 className="font-semibold text-danger">Zona de riesgo</h2>
            <p className="mt-1 text-sm text-ink-2">Los pedidos existentes conservan el nombre, SKU y precio de cada ítem.</p>
            <div className="mt-3"><ConfirmButton action={deleteProductAction.bind(null, id)} label="Eliminar producto" confirmLabel="Sí, eliminar" redirectTo="/admin/productos" /></div>
          </section>
        )}
      </aside>
    </form>
  );
}
