import { useState } from "react";
import { CLINIC } from "../data/seed";
import { addDays, hhmm, longDate, today } from "../lib/dates";
import { pro, treatment } from "../lib/agenda";
import { useStore } from "../lib/store";
import { Btn, Card, StatusBadge } from "../components/ui";

export function Reminders({ toast }: { toast: (m: string) => void }) {
  const { state, dispatch } = useStore();
  const options = Array.from({ length: 10 }, (_, i) => addDays(today(), i + 1)).filter((d) => state.appointments.some((a) => a.date === d && a.status !== "cancelado")).slice(0, 3);
  const [day, setDay] = useState(options[0] ?? addDays(today(), 1));
  const list = state.appointments.filter((a) => a.date === day && a.status !== "cancelado").sort((a, b) => a.start - b.start);
  const pending = list.filter((a) => !a.reminded);
  const [preview, setPreview] = useState<string | null>(null);
  const sel = list.find((a) => a.id === preview) ?? pending[0] ?? list[0];
  const msg = (id: string) => {
    const a = list.find((x) => x.id === id)!;
    const p = state.patients.find((x) => x.id === a.patientId)!;
    return `Hola ${p.name.split(" ")[0]} 👋 Te recordamos tu turno en ${CLINIC.name} ${CLINIC.tagline}:\n\n🗓 ${longDate(a.date)} a las ${hhmm(a.start)} h\n🦷 ${treatment(a.treatmentId).name} con ${pro(a.proId).name}\n📍 ${CLINIC.address}\n\nRespondé 1 para CONFIRMAR o 2 para CANCELAR. Si cancelás, el horario se ofrece a la lista de espera.`;
  };
  // Simula respuestas: la mayoría confirma
  const sendAll = () => {
    const ids = pending.map((a) => a.id);
    dispatch({ type: "remind", ids });
    ids.forEach((id, i) => { if (i % 5 !== 4) dispatch({ type: "status", id, status: "confirmado" }); });
    toast(`${ids.length} recordatorios enviados (simulado). ${ids.filter((_, i) => i % 5 !== 4).length} pacientes ya confirmaron.`);
  };
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card title="Recordatorios por WhatsApp" subtitle="Se envían solos el día hábil anterior. Acá podés revisarlos o enviarlos a mano." className="lg:col-span-3"
        action={<div className="flex gap-2">
          <select value={day} onChange={(e) => setDay(e.target.value)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm" aria-label="Día">
            {options.map((d) => <option key={d} value={d}>{d === addDays(today(), 1) ? "Mañana" : longDate(d)}</option>)}
          </select>
          <Btn variant="solid" onClick={sendAll} disabled={!pending.length}>Enviar {pending.length || ""}</Btn>
        </div>}>
        <ul className="divide-y divide-line">
          {list.map((a) => {
            const p = state.patients.find((x) => x.id === a.patientId);
            return (
              <li key={a.id}>
                <button onClick={() => setPreview(a.id)} className={`flex w-full items-center gap-3 px-2 py-2.5 text-left hover:bg-mint/60 ${sel?.id === a.id ? "bg-mint" : ""}`}>
                  <span className="tabular w-12 text-sm font-bold">{hhmm(a.start)}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p?.name}</span><span className="block truncate text-xs text-muted">{p?.phone} · {pro(a.proId).name}</span></span>
                  <span className={`text-xs font-semibold ${a.reminded ? "text-good" : "text-warn"}`}>{a.reminded ? "Enviado" : "Pendiente"}</span>
                  <StatusBadge status={a.status} />
                </button>
              </li>
            );
          })}
          {!list.length && <li className="py-4 text-sm text-muted">No hay turnos ese día.</li>}
        </ul>
      </Card>
      <Card title="Vista previa del mensaje" className="lg:col-span-2">
        {sel ? (
          <div className="rounded-2xl bg-[#E9F5E5] p-4">
            <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm whitespace-pre-line shadow-sm">{msg(sel.id)}</div>
            <p className="mt-2 text-right text-[11px] text-muted">Enviado desde el número de la clínica · demo, no se envía nada real</p>
          </div>
        ) : <p className="text-sm text-muted">Elegí un turno.</p>}
      </Card>
    </div>
  );
}
