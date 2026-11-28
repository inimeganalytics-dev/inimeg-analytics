"use client";

import { useMemo, useState } from "react";
import { ProductImage } from "@/components/art/product-art";
import { useToast } from "@/components/ui/toast";
import { formatPrice } from "@/lib/format";
import { useCart } from "./cart-context";
import { QtyStepper } from "./qty-stepper";

type Variant = { id: number; sku: string; colorName: string; colorHex: string; size: string | null; stock: number };
type Image = { id: number; src: string; alt: string };

export function ProductPurchase({
  name,
  art,
  price,
  compareAtPrice,
  variants,
  images,
  children,
}: {
  name: string;
  art: string;
  price: number;
  compareAtPrice: number | null;
  variants: Variant[];
  images: Image[];
  children?: React.ReactNode;
}) {
  const { add, openDrawer, items } = useCart();
  const toast = useToast();
  const colors = useMemo(() => [...new Map(variants.map((v) => [v.colorName, { name: v.colorName, hex: v.colorHex, stock: 0 }])).values()].map((c) => ({ ...c, stock: variants.filter((v) => v.colorName === c.name).reduce((s, v) => s + v.stock, 0) })), [variants]);
  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0];
  const [color, setColor] = useState(firstAvailable.colorName);
  const sizes = variants.filter((v) => v.colorName === color);
  const [size, setSize] = useState<string | null>(firstAvailable.size);
  const selected = sizes.find((v) => v.size === size) ?? sizes.find((v) => v.stock > 0) ?? sizes[0];
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [adding, setAdding] = useState(false);
  const inCart = items.find((i) => i.variantId === selected.id)?.quantity ?? 0;
  const maxQty = Math.max(0, Math.min(10, selected.stock) - inCart);
  const hex = selected.colorHex;

  function chooseColor(name: string) {
    setColor(name);
    const sameSize = variants.find((v) => v.colorName === name && v.size === size && v.stock > 0);
    const any = variants.find((v) => v.colorName === name && v.stock > 0) ?? variants.find((v) => v.colorName === name)!;
    setSize((sameSize ?? any).size);
    setQty(1);
  }

  function addToCart() {
    if (maxQty <= 0) return;
    setAdding(true);
    add(selected.id, Math.min(qty, maxQty));
    setTimeout(() => {
      setAdding(false);
      toast.show(`Agregaste ${name} (${[selected.colorName, selected.size].filter(Boolean).join(" · ")}) al carrito`);
      openDrawer();
      setQty(1);
    }, 250);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      {/* Galería */}
      <div className="lg:sticky lg:top-32 lg:self-start">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-paper-2 ring-1 ring-line">
          <ProductImage key={`${active}-${hex}`} src={images[active]?.src ?? "art:hero"} kind={art} color={hex} alt={images[active]?.alt ?? name} className="h-full w-full animate-fade-up" />
          <span className="label-mono absolute bottom-3 right-3 rounded-full bg-white/85 px-2.5 py-1">
            {active + 1} / {images.length}
          </span>
        </div>
        <ul className="mt-3 grid grid-cols-4 gap-3" aria-label="Galería de imágenes">
          {images.map((img, i) => (
            <li key={img.id}>
              <button type="button" onClick={() => setActive(i)} aria-label={`Ver imagen ${i + 1}: ${img.alt}`} aria-current={i === active} className={`block aspect-[4/3] w-full overflow-hidden rounded-xl ring-2 transition ${i === active ? "ring-ink" : "ring-transparent hover:ring-line"}`}>
                <ProductImage src={img.src} kind={art} color={hex} alt="" className="h-full w-full" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Compra */}
      <div>
        {children}
        <div className="mt-5 flex items-baseline gap-3 tabular-nums">
          <span className="text-3xl font-semibold tracking-tight">{formatPrice(price)}</span>
          {compareAtPrice && <s className="text-lg text-ink-3">{formatPrice(compareAtPrice)}</s>}
        </div>
        <p className="mt-1 text-sm text-ink-2">o 3 cuotas de {formatPrice(Math.ceil(price / 3))} (demo)</p>

        <fieldset className="mt-8">
          <legend className="text-sm font-semibold">
            Color: <span className="font-normal text-ink-2">{color}</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => chooseColor(c.name)}
                aria-pressed={c.name === color}
                aria-label={`${c.name}${c.stock === 0 ? " (sin stock)" : ""}`}
                title={c.name}
                className={`relative h-11 w-11 rounded-full ring-offset-2 ring-offset-paper transition ${c.name === color ? "ring-2 ring-ink" : "ring-1 ring-line hover:ring-ink-3"}`}
                style={{ background: c.hex }}
              >
                {c.stock === 0 && <span aria-hidden className="absolute inset-0 m-auto h-px w-full rotate-45 bg-danger" />}
              </button>
            ))}
          </div>
        </fieldset>

        {sizes.some((v) => v.size) && (
          <fieldset className="mt-6">
            <legend className="text-sm font-semibold">Opción</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={v.stock === 0}
                  onClick={() => { setSize(v.size); setQty(1); }}
                  aria-pressed={v.id === selected.id}
                  className={`min-h-11 rounded-xl border px-4 text-sm transition disabled:cursor-not-allowed disabled:border-dashed disabled:text-ink-3 disabled:line-through ${v.id === selected.id ? "border-ink bg-ink text-paper" : "border-line bg-white hover:border-ink"}`}
                >
                  {v.size}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <p className="mt-6 flex items-center gap-2 text-sm" aria-live="polite">
          <span className={`h-2 w-2 rounded-full ${selected.stock === 0 ? "bg-danger" : selected.stock <= 5 ? "bg-warn" : "bg-ok"}`} />
          {selected.stock === 0 ? "Sin stock en esta variante" : selected.stock <= 5 ? `¡Quedan ${selected.stock}! Envío en 24–48 h` : "En stock · Envío en 24–48 h"}
          <span className="label-mono ml-auto">SKU {selected.sku}</span>
        </p>

        <div className="mt-6 flex gap-3">
          {selected.stock > 0 && <QtyStepper value={Math.min(qty, Math.max(1, maxQty))} max={Math.max(1, maxQty)} label={name} onChange={setQty} />}
          <button type="button" onClick={addToCart} disabled={maxQty <= 0 || adding} className="btn btn-primary h-11 flex-1">
            {adding ? (
              <span className="inline-flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" />Agregando…</span>
            ) : selected.stock === 0 ? "Sin stock" : maxQty <= 0 ? "Ya tenés el máximo en el carrito" : "Agregar al carrito"}
          </button>
        </div>
        {inCart > 0 && <p className="mt-2 text-sm text-ink-2">Ya tenés {inCart} en el carrito.</p>}
      </div>
    </div>
  );
}
