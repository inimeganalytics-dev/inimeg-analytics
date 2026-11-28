import type { ReactNode } from "react";
import { STATUS_CLS, type MStatus } from "../lib/logic";

export function PageHeader({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>{sub && <p className="mt-1 max-w-3xl text-sm text-muted">{sub}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
export function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "bad" }) {
  return <div className="rounded-2xl border border-line bg-white p-4"><p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p><p className={`tabular mt-1.5 font-display text-2xl font-bold ${tone === "bad" ? "text-red-700" : ""}`}>{value}</p>{hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}</div>;
}
export function Pill({ s }: { s: MStatus }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${STATUS_CLS[s]}`}>{s}</span>;
}
/** Código visual del carnet: patrón determinístico a partir del número de socio (no es un QR real). */
export function Pass({ value, size = 120 }: { value: number; size?: number }) {
  const n = 21; let x = value * 2654435761;
  const cells: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const finder = (i < 7 && j < 7) || (i < 7 && j >= n - 7) || (i >= n - 7 && j < 7);
    if (finder) { const ii = i < 7 ? i : i - (n - 7), jj = j < 7 ? j : j - (n - 7); if (ii === 0 || ii === 6 || jj === 0 || jj === 6 || (ii >= 2 && ii <= 4 && jj >= 2 && jj <= 4)) cells.push([i, j]); continue; }
    x = (x * 1103515245 + 12345) >>> 0;
    if ((x >>> 16) & 1) cells.push([i, j]);
  }
  return <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} role="img" aria-label={`Código de acceso del socio ${value}`} className="rounded-lg bg-white"><rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />{cells.map(([i, j]) => <rect key={`${i}-${j}`} x={j} y={i} width="1.02" height="1.02" fill="#111" />)}</svg>;
}
