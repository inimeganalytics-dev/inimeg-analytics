"use client";

import { useCart } from "./cart-context";

export function CartButton() {
  const { count, openDrawer, hydrated } = useCart();
  return (
    <button
      type="button"
      onClick={openDrawer}
      className="relative inline-flex h-10 items-center gap-2 rounded-full bg-ink pl-3 pr-4 text-sm font-semibold text-paper transition-colors hover:bg-plan"
      aria-label={`Abrir carrito (${count} ${count === 1 ? "producto" : "productos"})`}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
        <path d="M3 5h14l-1.4 9.2a2 2 0 0 1-2 1.8H6.4a2 2 0 0 1-2-1.8L3 5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M7 7V4.5a3 3 0 0 1 6 0V7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
      <span className="tabular-nums" aria-hidden>{hydrated ? count : 0}</span>
    </button>
  );
}
