import { useEffect, useRef, type ReactNode } from "react";

export function Card({ title, subtitle, action, children, className = "", pad = true }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`rounded-xl border border-line bg-card ${pad ? "p-4 sm:p-5" : ""} ${className}`}>
      {(title || action) && (
        <header className={`flex flex-wrap items-start justify-between gap-2 ${pad ? "mb-4" : "p-4 pb-3 sm:px-5"}`}>
          <div>{title && <h2 className="font-semibold">{title}</h2>}{subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}</div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
export function Btn({ children, onClick, variant = "ghost", type = "button", disabled, className = "" }: { children: ReactNode; onClick?: () => void; variant?: "ghost" | "solid" | "danger" | "accent"; type?: "button" | "submit"; disabled?: boolean; className?: string }) {
  const cls = { solid: "bg-navy text-white hover:bg-navy-2", accent: "bg-amber text-navy hover:brightness-95", ghost: "border border-line bg-white hover:border-navy/40", danger: "border border-red-200 bg-white text-bad hover:bg-red-50" }[variant];
  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${cls} ${className}`}>{children}</button>;
}
export function Drawer({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button className="no-print absolute inset-0 bg-ink/40" aria-label="Cerrar" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className={`anim-in relative h-full w-full ${wide ? "max-w-3xl" : "max-w-lg"} overflow-y-auto bg-white p-5 shadow-2xl sm:p-6`}>
        <div className="no-print mb-4 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-soft" aria-label="Cerrar">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "bad" | "warn" | "good" }) {
  const c = tone === "bad" ? "text-bad" : tone === "warn" ? "text-warn" : tone === "good" ? "text-good" : "";
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
      <p className={`tabular mt-2 font-mono text-2xl font-semibold tracking-tight ${c}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
