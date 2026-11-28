import { useState } from "react";
import { PageHeader } from "../components/ui";
import { iso, OBLIGATIONS, startOfDay } from "../data/seed";
import { card, cap } from "../lib/format";
import { inputCls } from "../lib/router";
import { useStore } from "../lib/store";

const COLORS: Record<string, string> = { Sueldos: "bg-slate-600 text-white", IVA: "bg-teal text-white", Ganancias: "bg-indigo-600 text-white", IIBB: "bg-amber-500 text-white", "F.931": "bg-rose-600 text-white", Monotributo: "bg-sky-600 text-white" };
export function Calendar() {
  const { state } = useStore();
  const today = startOfDay();
  const [offset, setOffset] = useState(0);
  const [staff, setStaff] = useState("");
  const [sel, setSel] = useState<string>(iso(today));
  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const clientIds = new Set(state.clients.filter((c) => !staff || c.staffId === staff).map((c) => c.id));
  const dues = state.dues.filter((d) => clientIds.has(d.clientId));
  const dayDues = (d: string) => dues.filter((x) => x.date === d);
  const selDues = dayDues(sel);
  return (
    <>
      <PageHeader title="Vencimientos" sub="Calendario de obligaciones por cliente. Es el que usa el flujo “Aviso de vencimientos”. Las fechas son simuladas (día base + terminación de CUIT); en producción se toman del calendario oficial de ARCA y del organismo provincial." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button className="rounded-lg border border-line bg-white px-3 py-2 text-sm" onClick={() => setOffset(0)} disabled={offset === 0} aria-label="Mes anterior">←</button>
        <span className="min-w-36 text-center font-bold">{cap(first.toLocaleDateString("es-AR", { month: "long", year: "numeric" }))}</span>
        <button className="rounded-lg border border-line bg-white px-3 py-2 text-sm" onClick={() => setOffset(1)} disabled={offset === 1} aria-label="Mes siguiente">→</button>
        <select aria-label="Responsable" className={`${inputCls} ml-auto w-auto`} value={staff} onChange={(e) => setStaff(e.target.value)}><option value="">Todo el equipo</option>{state.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className={`${card} overflow-hidden`}>
          <div className="grid grid-cols-7 border-b border-line bg-bg text-center text-xs font-semibold text-muted">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => <div key={d} className="py-2">{d}</div>)}</div>
          <div className="grid grid-cols-7">
            {Array.from({ length: lead }, (_, i) => <div key={`e${i}`} className="min-h-20 border-r border-b border-line bg-bg/50 sm:min-h-24" />)}
            {Array.from({ length: daysIn }, (_, i) => {
              const d = iso(new Date(first.getFullYear(), first.getMonth(), i + 1));
              const ds = dayDues(d);
              const groups = Object.entries(ds.reduce<Record<string, number>>((a, x) => ({ ...a, [x.obligation]: (a[x.obligation] ?? 0) + 1 }), {}));
              return (
                <button key={d} onClick={() => setSel(d)} aria-pressed={sel === d} aria-label={`${i + 1}: ${ds.length} vencimientos`} className={`min-h-20 border-r border-b border-line p-1.5 text-left align-top transition hover:bg-mint/50 sm:min-h-24 ${sel === d ? "bg-mint" : ""} ${d < iso(today) ? "opacity-60" : ""}`}>
                  <span className={`text-xs font-semibold ${d === iso(today) ? "rounded-full bg-ink px-1.5 py-0.5 text-white" : ""}`}>{i + 1}</span>
                  <span className="mt-1 flex flex-col gap-0.5">{groups.map(([o, n]) => <span key={o} className={`truncate rounded px-1 text-[10px] font-semibold sm:text-[11px] ${COLORS[o]}`}>{o} · {n}</span>)}</span>
                </button>
              );
            })}
          </div>
        </div>
        <aside className={`${card} p-5 lg:self-start`}>
          <h2 className="font-bold">{cap(new Date(sel + "T12:00:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }))}</h2>
          <p className="text-xs text-muted">{selDues.length} vencimientos</p>
          <ul className="mt-3 max-h-[480px] space-y-2 overflow-y-auto">{selDues.map((d) => { const c = state.clients.find((x) => x.id === d.clientId)!; return (
            <li key={d.id} className="flex items-start gap-2 text-sm"><span className={`mt-0.5 rounded px-1.5 text-[11px] font-semibold ${COLORS[d.obligation]}`}>{d.obligation}</span><span className="min-w-0"><span className="block truncate font-medium">{c.name}</span><span className="text-xs text-muted">{OBLIGATIONS[d.obligation].label} · {d.done ? "presentado" : c.docsPending ? `falta documentación (${c.docsPending})` : "listo para presentar"}</span></span></li>
          ); })}</ul>
          {!selDues.length && <p className="mt-3 text-sm text-muted">Sin vencimientos este día.</p>}
        </aside>
      </div>
    </>
  );
}
