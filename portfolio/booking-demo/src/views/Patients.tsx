import { useEffect, useState } from "react";
import { fromKey, hhmm, shortDate, today } from "../lib/dates";
import { pro, treatment } from "../lib/agenda";
import { useStore } from "../lib/store";
import { Card, StatusBadge } from "../components/ui";
import { inputCls } from "../lib/styles";

export function Patients({ initialId }: { initialId?: string }) {
  const { state, dispatch } = useStore();
  const [q, setQ] = useState("");
  const [id, setId] = useState<string | undefined>(initialId);
  useEffect(() => { if (initialId) setId(initialId); }, [initialId]);
  const stats = (pid: string) => {
    const list = state.appointments.filter((a) => a.patientId === pid);
    const pastList = list.filter((a) => a.date < today() && a.status !== "cancelado");
    return { list, visits: pastList.filter((a) => a.status === "asistió").length, abs: pastList.filter((a) => a.status === "ausente").length, next: list.filter((a) => a.date >= today() && a.status !== "cancelado").sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0] };
  };
  const list = state.patients.filter((p) => !q || `${p.name} ${p.phone} ${p.email}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  const sel = state.patients.find((p) => p.id === id);
  const s = sel ? stats(sel.id) : null;

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card title={`Pacientes (${state.patients.length})`} className="lg:col-span-2">
        <input className={inputCls} placeholder="Buscar por nombre, teléfono o email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar paciente" />
        <ul className="mt-3 max-h-[560px] divide-y divide-line overflow-y-auto">
          {list.map((p) => {
            const st = stats(p.id);
            return (
              <li key={p.id}>
                <button onClick={() => setId(p.id)} className={`flex w-full items-center justify-between gap-2 px-2 py-2.5 text-left hover:bg-mint/60 ${id === p.id ? "bg-mint" : ""}`}>
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block text-xs text-muted">{p.insurance}</span></span>
                  <span className="text-right text-xs text-muted">{st.next ? <>Próximo: {shortDate(st.next.date)}</> : "Sin turno"}{st.abs >= 2 && <span className="block font-semibold text-bad">{st.abs} ausencias</span>}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
      <div className="lg:col-span-3">
        {sel && s ? (
          <Card title={sel.name} subtitle={`Paciente desde ${fromKey(sel.since).toLocaleDateString("es-AR", { month: "long", year: "numeric" })} · ${sel.insurance}`}>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-mint p-3"><p className="text-2xl font-bold">{s.visits}</p><p className="text-xs text-muted">visitas</p></div>
              <div className="rounded-xl bg-mint p-3"><p className={`text-2xl font-bold ${s.abs >= 2 ? "text-bad" : ""}`}>{s.abs}</p><p className="text-xs text-muted">ausencias</p></div>
              <div className="rounded-xl bg-mint p-3"><p className="text-sm font-bold">{s.next ? `${shortDate(s.next.date)} ${hhmm(s.next.start)}` : "—"}</p><p className="text-xs text-muted">próximo turno</p></div>
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-muted">Celular</dt><dd className="font-medium">{sel.phone}</dd></div>
              <div><dt className="text-xs text-muted">Email</dt><dd className="font-medium">{sel.email}</dd></div>
            </dl>
            <label className="mt-4 block text-sm">
              <span className="font-medium">Notas clínicas y administrativas</span>
              <textarea className={`${inputCls} mt-1`} rows={3} value={sel.notes} onChange={(e) => dispatch({ type: "notes", patientId: sel.id, notes: e.target.value })} placeholder="Alergias, preferencias, observaciones…" />
              <span className="text-xs text-muted">Se guarda automáticamente.</span>
            </label>
            <h3 className="mt-5 font-semibold">Historial de turnos</h3>
            <ul className="mt-2 divide-y divide-line text-sm">
              {[...s.list].sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span><span >{shortDate(a.date)}</span> {hhmm(a.start)} · {treatment(a.treatmentId).name} <span className="text-muted">· {pro(a.proId).name}</span></span>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <Card><p className="py-10 text-center text-sm text-muted">Elegí un paciente para ver su ficha.</p></Card>
        )}
      </div>
    </div>
  );
}
