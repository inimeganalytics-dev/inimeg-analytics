import type { ReactNode } from "react";
import { signedPct } from "../lib/metrics";


export function Card({ title, subtitle, action, children, className = "" }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-paper p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Delta({ value, invert = false, label }: { value: number; invert?: boolean; label?: string }) {
  const good = invert ? value < 0 : value > 0;
  const flat = Math.abs(value) < 0.005;
  const color = flat ? "text-muted" : good ? "text-good" : "text-bad";
  return (
    <span className={`tabular inline-flex items-center gap-1 text-sm font-medium ${color}`}>
      <span aria-hidden>{flat ? "→" : value > 0 ? "↑" : "↓"}</span>
      {signedPct(value)}
      {label && <span className="font-normal text-muted">{label}</span>}
    </span>
  );
}

export function Kpi({ label, value, delta, invert, hint }: { label: string; value: string; delta?: number; invert?: boolean; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
      <p className="text-xs font-medium tracking-wide text-muted uppercase">{label}</p>
      <p className="tabular mt-2 font-display text-[28px] leading-none font-semibold tracking-tight sm:text-[32px]">{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2">
        {delta !== undefined && <Delta value={delta} invert={invert} label="vs. anterior" />}
        {hint && <span className="text-sm text-muted">{hint}</span>}
      </div>
    </div>
  );
}

export function Sparkline({ values, color = "#1E3A2F", width = 120, height = 32 }: { values: number[]; color?: string; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const min = Math.min(...values), max = Math.max(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * width},${height - 2 - ((v - min) / (max - min || 1)) * (height - 4)}`);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="overflow-visible">
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Button({ children, onClick, variant = "ghost", type = "button" }: { children: ReactNode; onClick?: () => void; variant?: "ghost" | "solid"; type?: "button" | "submit" }) {
  const cls = variant === "solid"
    ? "bg-forest text-cream hover:bg-forest-2"
    : "border border-line bg-paper hover:border-forest/40";
  return <button type={type} onClick={onClick} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${cls}`}>{children}</button>;
}

