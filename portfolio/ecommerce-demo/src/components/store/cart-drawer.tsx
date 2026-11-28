"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { FREE_SHIPPING_FROM, formatPrice } from "@/lib/format";
import { useCart } from "./cart-context";
import { CartLines } from "./cart-lines";
import { useCartQuote } from "./use-cart-quote";

export function CartDrawer() {
  const { drawerOpen, closeDrawer, count } = useCart();
  const quote = useCartQuote(drawerOpen);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;
  const missing = FREE_SHIPPING_FROM - quote.subtotal;
  const blocked = quote.lines.some((l) => l.quote && (!l.quote.available || l.quantity > l.quote.stock));

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <button className="absolute inset-0 bg-ink/40" aria-label="Cerrar carrito" onClick={closeDrawer} />
      <div ref={panelRef} tabIndex={-1} className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in flex-col bg-paper shadow-2xl outline-none">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="cart-title" className="text-lg font-semibold">
            Tu carrito <span className="text-ink-3">({count})</span>
          </h2>
          <button onClick={closeDrawer} className="h-9 w-9 rounded-full hover:bg-paper-2" aria-label="Cerrar">✕</button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {quote.empty ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="label-mono">Carrito vacío</p>
              <p className="mt-2 max-w-60 text-ink-2">Todavía no agregaste productos. Empezá por lo más elegido.</p>
              <Link href="/catalogo" onClick={closeDrawer} className="btn btn-primary mt-6">Ver la tienda</Link>
            </div>
          ) : quote.error ? (
            <p className="rounded-xl bg-danger-soft p-4 text-sm text-danger">No pudimos actualizar los precios. Revisá tu conexión e intentá de nuevo.</p>
          ) : (
            <CartLines quote={quote} compact onNavigate={closeDrawer} />
          )}
        </div>
        {!quote.empty && (
          <div className="space-y-3 border-t border-line bg-white/60 px-5 py-5">
            {quote.subtotal > 0 && (
              <div>
                <p className="text-sm text-ink-2">{missing > 0 ? <>Te faltan <strong className="text-ink">{formatPrice(missing)}</strong> para el envío gratis.</> : <strong className="text-ok">¡Tenés envío gratis!</strong>}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-3">
                  <div className="h-full rounded-full bg-plan transition-[width]" style={{ width: `${Math.min(100, (quote.subtotal / FREE_SHIPPING_FROM) * 100)}%` }} />
                </div>
              </div>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-ink-2">Subtotal</span>
              <span className="text-xl font-semibold tabular-nums">{quote.loading ? "…" : formatPrice(quote.subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/carrito" onClick={closeDrawer} className="btn btn-ghost">Ver carrito</Link>
              {blocked ? (
                <button className="btn btn-primary" disabled>Finalizar compra</button>
              ) : (
                <Link href="/checkout" onClick={closeDrawer} className="btn btn-primary">Finalizar compra</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
