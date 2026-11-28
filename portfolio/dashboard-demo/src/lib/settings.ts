import { useCallback, useEffect, useState } from "react";

export type Settings = { targetFoodCost: number; monthlyGoal: Record<string, number> };
export const DEFAULT_SETTINGS: Settings = {
  targetFoodCost: 0.33,
  monthlyGoal: { pal: 230_000_000, bel: 200_000_000, nun: 165_000_000, cab: 180_000_000 },
};
const KEY = "mesa-demo:settings:v2";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => read(KEY, DEFAULT_SETTINGS));
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* modo privado */ }
  }, [settings]);
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);
  return { settings, setSettings, reset };
}

export function useHashRoute<T extends string>(routes: readonly T[], fallback: T) {
  const parse = () => {
    const h = window.location.hash.replace(/^#\/?/, "") as T;
    return routes.includes(h) ? h : fallback;
  };
  const [route, setRoute] = useState<T>(parse);
  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return route;
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  // ; como separador para que Excel en español lo abra en columnas
  const csv = "﻿" + rows.map((r) => r.map(esc).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
