"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

export type CartItem = { variantId: number; quantity: number };

// Carrito persistente en localStorage, expuesto como "external store" (sin hidratar con efectos).
const KEY = "plano.cart.v1";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };

function read(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.items;
  }
  if (raw === cache.raw) return cache.items;
  let items: CartItem[] = EMPTY;
  try {
    const parsed = JSON.parse(raw ?? "[]");
    if (Array.isArray(parsed)) {
      items = parsed
        .filter((i) => Number.isInteger(i?.variantId) && Number.isInteger(i?.quantity) && i.quantity > 0)
        .map((i) => ({ variantId: i.variantId, quantity: Math.min(10, i.quantity) }));
    }
  } catch {
    items = EMPTY;
  }
  cache = { raw, items };
  return items;
}

function write(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* almacenamiento no disponible: el carrito vive solo en memoria */
    cache = { raw: JSON.stringify(items), items };
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

type CartApi = {
  items: CartItem[];
  count: number;
  hydrated: boolean;
  add: (variantId: number, quantity?: number) => void;
  setQuantity: (variantId: number, quantity: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const add = useCallback((variantId: number, quantity = 1) => {
    const current = read();
    const existing = current.find((i) => i.variantId === variantId);
    write(
      existing
        ? current.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(10, i.quantity + quantity) } : i))
        : [...current, { variantId, quantity: Math.min(10, quantity) }],
    );
  }, []);
  const setQuantity = useCallback((variantId: number, quantity: number) => {
    write(quantity <= 0 ? read().filter((i) => i.variantId !== variantId) : read().map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(10, quantity) } : i)));
  }, []);
  const remove = useCallback((variantId: number) => write(read().filter((i) => i.variantId !== variantId)), []);
  const clear = useCallback(() => write([]), []);

  const api = useMemo<CartApi>(
    () => ({
      items,
      count: items.reduce((s, i) => s + i.quantity, 0),
      hydrated,
      add,
      setQuantity,
      remove,
      clear,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
    }),
    [items, hydrated, add, setQuantity, remove, clear, drawerOpen],
  );
  return <CartContext value={api}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart fuera de CartProvider");
  return ctx;
}
