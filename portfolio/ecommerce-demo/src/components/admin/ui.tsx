export function PageHeader({ title, eyebrow, actions, children }: { title: string; eyebrow?: string; actions?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="label-mono">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {children}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function AdminSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Cargando">
      <div className="skeleton mb-6 h-9 w-56" />
      <div className="card space-y-3 p-4">{Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton h-10" />)}</div>
    </div>
  );
}

export function Delta({ current, previous }: { current: number; previous: number }) {
  if (!previous) return <span className="text-xs text-ink-3">sin período previo</span>;
  const pct = Math.round(((current - previous) / previous) * 100);
  return <span className={`text-xs font-semibold ${pct >= 0 ? "text-ok" : "text-danger"}`}>{pct >= 0 ? "▲" : "▼"} {Math.abs(pct)}% vs. 30 días previos</span>;
}
