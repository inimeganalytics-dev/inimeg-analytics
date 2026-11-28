import type { ReactNode } from "react";
import type { Run, StepLog } from "../data/seed";
import { RUN_STATUS, STEP_STATUS } from "../lib/format";

export function Badge({ status }: { status: Run["status"] }) {
  const s = RUN_STATUS[status];
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${s.cls}`}>{s.label}</span>;
}
export function StepDot({ status, running }: { status?: StepLog["status"]; running?: boolean }) {
  if (running) return <span className="running grid size-6 shrink-0 place-items-center rounded-full bg-teal text-xs text-white" aria-label="Ejecutando">…</span>;
  if (!status) return <span className="size-6 shrink-0 rounded-full border-2 border-dashed border-line" aria-hidden />;
  const s = STEP_STATUS[status];
  return <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${s.cls}`} title={s.label} aria-label={s.label}>{s.icon}</span>;
}
export function PageHeader({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">{title}</h1>{sub && <p className="mt-1 max-w-3xl text-sm text-muted">{sub}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
export function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <div className="rounded-xl border border-line bg-white p-4"><p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p><p className="tabular mt-1.5 text-2xl font-extrabold">{value}</p>{hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}</div>;
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!on); }} className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-teal" : "bg-slate-300"}`}>
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}
