"use client";

import Link from "next/link";
import { ProductArt } from "@/components/art/product-art";
import { formatPrice } from "@/lib/format";
import { useCart } from "./cart-context";
import { QtyStepper } from "./qty-stepper";
import type { useCartQuote } from "./use-cart-quote";

type Quote = ReturnType<typeof useCartQuote>;

export function CartLines({ quote, compact = false, onNavigate }: { quote: Quote; compact?: boolean; onNavigate?: () => void }) {
  const { setQuantity, remove } = useCart();
  if (quote.loading && quote.lines.every((l) => !l.quote)) {
    return (
      <ul className="space-y-4" aria-busy="true" aria-label="Cargando carrito">
        {[0, 1].map((i) => (
          <li key={i} className="flex gap-4">
            <div className="skeleton h-20 w-20 shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="skeleton h-4 w-2/3" />
              <div className="skeleton h-3 w-1/3" />
            </div>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="divide-y divide-line">
      {quote.lines.map(({ variantId, quantity, quote: q }) =>
        !q ? null : (
          <li key={variantId} className="flex gap-4 py-4 first:pt-0">
            <Link href={`/producto/${q.slug}`} onClick={onNavigate} className={`${compact ? "h-20 w-20" : "h-24 w-24 sm:h-28 sm:w-28"} shrink-0 overflow-hidden rounded-xl bg-paper-2`}>
              <ProductArt kind={q.art} color={q.colorHex} className="h-full w-full" title={q.name} />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/producto/${q.slug}`} onClick={onNavigate} className="block truncate font-semibold hover:text-plan">
                    {q.name}
                  </Link>
                  <p className="text-sm text-ink-2">{q.variant}</p>
                </div>
                <p className="shrink-0 font-semibold tabular-nums">{formatPrice(q.price * quantity)}</p>
              </div>
              {!q.available ? (
                <p className="mt-1 text-sm font-medium text-danger">Sin stock: quitalo para continuar.</p>
              ) : quantity > q.stock ? (
                <p className="mt-1 text-sm font-medium text-warn">Solo quedan {q.stock}. Ajustá la cantidad.</p>
              ) : null}
              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                {q.available ? (
                  <QtyStepper size="sm" value={quantity} max={q.stock} label={q.name} onChange={(n) => setQuantity(variantId, n)} />
                ) : (
                  <span />
                )}
                <button type="button" onClick={() => remove(variantId)} className="text-sm text-ink-2 underline-offset-2 hover:text-danger hover:underline">
                  Quitar
                </button>
              </div>
            </div>
          </li>
        ),
      )}
    </ul>
  );
}
