"use client";

import Link from "next/link";
import { FREE_SHIPPING_FROM, formatPrice, shippingFor } from "@/lib/format";
import { CartLines } from "./cart-lines";
import { useCartQuote } from "./use-cart-quote";

export function CartPageView() {
  const quote = useCartQuote();
  if (!quote.hydrated) return <div className="skeleton h-64" aria-busy="true" />;
  if (quote.empty) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-line px-6 py-20 text-center">
        <p className="label-mono">Carrito vacío</p>
        <p className="mx-auto mt-3 max-w-sm text-ink-2">Todavía no agregaste productos.</p>
        <Link href="/catalogo" className="btn btn-primary mt-6">Explorar la tienda</Link>
      </div>
    );
  }
  const blocked = quote.lines.some((l) => l.quote && (!l.quote.available || l.quantity > l.quote.stock));
  const shipping = shippingFor(quote.subtotal);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="card p-5 sm:p-6">
        {quote.error ? <p className="text-danger">No pudimos actualizar los precios. Recargá la página.</p> : <CartLines quote={quote} />}
      </div>
      <aside className="card h-fit p-6 lg:sticky lg:top-32" aria-label="Resumen">
        <h2 className="text-lg font-semibold">Resumen</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="tabular-nums">{formatPrice(quote.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-2">Envío</dt><dd className="tabular-nums">{shipping === 0 ? "Gratis" : formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{quote.loading ? "…" : formatPrice(quote.subtotal + shipping)}</dd></div>
        </dl>
        {shipping > 0 && <p className="mt-3 text-xs text-ink-2">Sumá {formatPrice(FREE_SHIPPING_FROM - quote.subtotal)} más para envío gratis.</p>}
        {blocked ? (
          <button className="btn btn-primary mt-6 w-full" disabled>Revisá el stock para continuar</button>
        ) : (
          <Link href="/checkout" className={`btn btn-primary mt-6 w-full ${quote.loading ? "pointer-events-none opacity-60" : ""}`}>Continuar al checkout</Link>
        )}
        <Link href="/catalogo" className="mt-3 block text-center text-sm text-ink-2 hover:text-ink">Seguir comprando</Link>
      </aside>
    </div>
  );
}
