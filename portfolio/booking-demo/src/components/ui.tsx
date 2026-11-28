import { useEffect, useRef, type ReactNode } from "react";
import type { Status } from "../data/seed";
import { STATUS_STYLE } from "../lib/styles";


export function StatusBadge({ status }: { status: Status }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[status]}`}>{status}</span>;
}

export function Card({ title, subtitle, action, children, className = "" }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-card p-4 sm:p-5 ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>{title && <h2 className="font-semibold">{title}</h2>}{subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}</div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Btn({ children, onClick, variant = "ghost", type = "button", disabled, className = "" }: { children: ReactNode; onClick?: () => void; variant?: "ghost" | "solid" | "danger"; type?: "button" | "submit"; disabled?: boolean; className?: string }) {
  const cls = { solid: "bg-teal text-white hover:bg-teal-2", ghost: "border border-line bg-white hover:border-teal/50", danger: "border border-rose-200 bg-white text-bad hover:bg-rose-50" }[variant];
  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${cls} ${className}`}>{children}</button>;
}

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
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
      <button className="absolute inset-0 bg-ink/30" aria-label="Cerrar" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className="anim-in relative h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-mint" aria-label="Cerrar">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-bad" role="alert">{error}</span>}
    </label>
  );
}
