import { PROS, TREATMENTS } from "../data/seed";
import { addDays, hhmm, shortDate, today } from "../lib/dates";
import { freeSlots, pro, treatment } from "../lib/agenda";
import { useStore } from "../lib/store";
import { Btn, Card } from "../components/ui";

export function Waitlist({ toast }: { toast: (m: string) => void }) {
  const { state, dispatch } = useStore();
  const suggestions = (w: (typeof state.waitlist)[number]) => {
    const pros = w.proId ? [pro(w.proId)] : PROS.filter((p) => p.treatments.includes(w.treatmentId));
    const out: { date: string; start: number; proId: string }[] = [];
    for (let i = 0; i < 21 && out.length < 3; i++) {
      const d = addDays(today(), i);
      for (const p of pros) {
        for (const m of freeSlots(state, p.id, d, treatment(w.treatmentId).duration)) {
          if (w.pref === "mañana" && m >= 13 * 60) continue;
          if (w.pref === "tarde" && m < 13 * 60) continue;
          out.push({ date: d, start: m, proId: p.id });
          break;
        }
        if (out.length >= 3) break;
      }
    }
    return out;
  };
  return (
    <div className="space-y-4">
      <Card title="Lista de espera" subtitle="Pacientes que quieren un turno antes. Cuando se libera un horario compatible, el sistema lo sugiere.">
        <ul className="space-y-3">
          {state.waitlist.map((w) => {
            const p = state.patients.find((x) => x.id === w.patientId)!;
            const sug = suggestions(w);
            return (
              <li key={w.id} className="rounded-2xl border border-line p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-muted">{treatment(w.treatmentId).name} · {w.proId ? pro(w.proId).name : "cualquier profesional"} · prefiere {w.pref} · espera desde {shortDate(w.since)}</p>
                  </div>
                  <Btn variant="danger" onClick={() => dispatch({ type: "wait-remove", id: w.id })}>Quitar</Btn>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sug.map((s) => (
                    <button key={`${s.date}-${s.start}-${s.proId}`} onClick={() => {
                      dispatch({ type: "book", appt: { patientId: p.id, proId: s.proId, treatmentId: w.treatmentId, date: s.date, start: s.start, status: "confirmado", source: "whatsapp", reminded: false, notes: "Asignado desde lista de espera" } });
                      dispatch({ type: "wait-remove", id: w.id });
                      toast(`Turno asignado a ${p.name}: ${shortDate(s.date)} ${hhmm(s.start)} h`);
                    }} className="rounded-xl border border-teal/40 bg-mint px-3 py-1.5 text-sm font-semibold text-teal-2 hover:border-teal">
                      Asignar {shortDate(s.date)} {hhmm(s.start)}
                    </button>
                  ))}
                  {!sug.length && <span className="text-sm text-muted">Sin horarios compatibles en las próximas 3 semanas.</span>}
                </div>
              </li>
            );
          })}
          {!state.waitlist.length && <li className="text-sm text-muted">No hay pacientes en espera.</li>}
        </ul>
      </Card>
      <AddWait onAdd={(m) => toast(m)} />
    </div>
  );
}

function AddWait({ onAdd }: { onAdd: (m: string) => void }) {
  const { state, dispatch } = useStore();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const patientId = String(f.get("patient"));
    dispatch({ type: "wait-add", item: { patientId, treatmentId: String(f.get("tr")), proId: f.get("pro") ? String(f.get("pro")) : null, pref: String(f.get("pref")) as "mañana", since: today() } });
    onAdd("Paciente agregado a la lista de espera");
  };
  const sel = "rounded-xl border border-line bg-white px-3 py-2 text-sm";
  return (
    <Card title="Agregar a la lista">
      <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
        <select name="patient" className={sel} aria-label="Paciente">{[...state.patients].sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select name="tr" className={sel} aria-label="Tratamiento">{TREATMENTS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
        <select name="pro" className={sel} aria-label="Profesional"><option value="">Cualquier profesional</option>{PROS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select name="pref" className={sel} aria-label="Preferencia"><option>cualquiera</option><option>mañana</option><option>tarde</option></select>
        <Btn type="submit" variant="solid">Agregar</Btn>
      </form>
    </Card>
  );
}
