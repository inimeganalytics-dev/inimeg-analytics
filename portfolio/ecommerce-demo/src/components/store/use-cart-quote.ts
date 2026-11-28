"use client";

import { useEffect, useState } from "react";
import { quoteCart, type QuotedLine } from "@/app/actions/store";
import { useCart } from "./cart-context";

/** Pide al servidor precios y stock actuales de las líneas del carrito. */
export function useCartQuote(enabled = true) {
  const { items, hydrated } = useCart();
  const [state, setState] = useState<{ key: string; lines: QuotedLine[] | null; error: boolean }>({ key: "", lines: null, error: false });
  const key = items.map((i) => i.variantId).sort((a, b) => a - b).join(",");

  useEffect(() => {
    if (!enabled || !hydrated || key === "") return;
    let cancelled = false;
    quoteCart(key.split(",").map(Number))
      .then((lines) => !cancelled && setState({ key, lines, error: false }))
      .catch(() => !cancelled && setState({ key, lines: null, error: true }));
    return () => {
      cancelled = true;
    };
  }, [key, enabled, hydrated]);

  const quoteMap = new Map((state.key === key ? state.lines ?? [] : []).map((l) => [l.variantId, l]));
  const lines = items
    .map((i) => ({ ...i, quote: quoteMap.get(i.variantId) }))
    .filter((l) => state.key !== key || l.quote); // descarta variantes eliminadas
  const loading = hydrated && key !== "" && state.key !== key && !state.error;
  const subtotal = lines.reduce((s, l) => s + (l.quote?.available ? l.quote.price * Math.min(l.quantity, l.quote.stock) : 0), 0);
  return { lines, loading, error: state.error && state.key === key, subtotal, empty: hydrated && items.length === 0, hydrated };
}
