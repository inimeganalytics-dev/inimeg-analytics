"use client";

import { useState, useTransition } from "react";
import { deleteCategoryAction, saveCategoryAction } from "@/app/actions/admin";
import { useToast } from "@/components/ui/toast";
import type { FieldErrors } from "@/lib/validation";
import { ConfirmButton } from "./delete-button";

type Cat = { id: number; name: string; slug: string; description: string; position: number; count: number };
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function CategoryRow({ cat, onDone }: { cat: Cat | null; onDone?: () => void }) {
  const [v, setV] = useState({ name: cat?.name ?? "", slug: cat?.slug ?? "", description: cat?.description ?? "", position: cat?.position ?? 99 });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, start] = useTransition();
  const toast = useToast();
  const dirty = !cat || v.name !== cat.name || v.slug !== cat.slug || v.description !== cat.description || v.position !== cat.position;

  return (
    <form
      className="grid gap-3 p-4 sm:grid-cols-[1fr_1fr_2fr_80px_auto] sm:items-start"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveCategoryAction(cat?.id ?? null, v);
          if (!res.ok) { setErrors(res.fields ?? {}); toast.show(res.error, "error"); return; }
          setErrors({});
          toast.show(res.message ?? "Guardado");
          if (!cat) { setV({ name: "", slug: "", description: "", position: 99 }); onDone?.(); }
        });
      }}
    >
      <div>
        <label className="label-mono mb-1 block sm:sr-only" htmlFor={`n-${cat?.id ?? "new"}`}>Nombre</label>
        <input id={`n-${cat?.id ?? "new"}`} className="field min-h-10" placeholder="Nombre" value={v.name} aria-invalid={!!errors.name} onChange={(e) => setV((s) => ({ ...s, name: e.target.value, slug: cat ? s.slug : slugify(e.target.value) }))} />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>
      <div>
        <label className="label-mono mb-1 block sm:sr-only" htmlFor={`s-${cat?.id ?? "new"}`}>Slug</label>
        <input id={`s-${cat?.id ?? "new"}`} className="field min-h-10 font-mono text-xs" placeholder="slug" value={v.slug} aria-invalid={!!errors.slug} onChange={(e) => setV((s) => ({ ...s, slug: e.target.value }))} />
        {errors.slug && <p className="field-error">{errors.slug}</p>}
      </div>
      <div>
        <label className="label-mono mb-1 block sm:sr-only" htmlFor={`d-${cat?.id ?? "new"}`}>Descripción</label>
        <input id={`d-${cat?.id ?? "new"}`} className="field min-h-10" placeholder="Descripción" value={v.description} onChange={(e) => setV((s) => ({ ...s, description: e.target.value }))} />
        {cat && <p className="mt-1 text-xs text-ink-3">{cat.count} productos</p>}
      </div>
      <div>
        <label className="label-mono mb-1 block sm:sr-only" htmlFor={`p-${cat?.id ?? "new"}`}>Orden</label>
        <input id={`p-${cat?.id ?? "new"}`} type="number" min={0} className="field min-h-10 tabular-nums" value={v.position} onChange={(e) => setV((s) => ({ ...s, position: e.target.valueAsNumber || 0 }))} />
      </div>
      <div className="flex items-center gap-1 whitespace-nowrap">
        <button className="btn btn-primary btn-sm" disabled={pending || !dirty}>{pending ? "…" : cat ? "Guardar" : "Crear"}</button>
        {cat && <ConfirmButton action={deleteCategoryAction.bind(null, cat.id)} label="Eliminar" confirmLabel={cat.count ? `Eliminar (${cat.count} quedan sin categoría)` : "Eliminar"} />}
      </div>
    </form>
  );
}

export function CategoriesManager({ categories }: { categories: Cat[] }) {
  return (
    <div className="space-y-6">
      <div className="card divide-y divide-line">
        <div className="hidden grid-cols-[1fr_1fr_2fr_80px_auto] gap-3 px-4 py-3 sm:grid">
          {["Nombre", "Slug", "Descripción", "Orden", ""].map((h) => <span key={h} className="label-mono">{h}</span>)}
        </div>
        {categories.map((c) => <CategoryRow key={`${c.id}-${c.name}-${c.slug}-${c.position}-${c.description}`} cat={c} />)}
      </div>
      <div className="card">
        <p className="px-4 pt-4 font-semibold">Nueva categoría</p>
        <CategoryRow cat={null} />
      </div>
    </div>
  );
}
