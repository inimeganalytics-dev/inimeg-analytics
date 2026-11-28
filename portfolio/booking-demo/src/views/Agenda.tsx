import { useCallback, useMemo, useState } from "react";
import { PROS, TREATMENTS, type Appointment, type Status } from "../data/seed";
import { addDays, dow, hhmm, longDate, shortDate, startOfWeek, today, type DayKey } from "../lib/dates";
import { active, conflict, end, pro, treatment } from "../lib/agenda";
import { useStore } from "../lib/store";
import { Btn, Drawer, Field, StatusBadge } from "../components/ui";
import { inputCls } from "../lib/styles";

const DAY_START = 8 * 60, DAY_END = 20 * 60, ROW = 40; // px por 30 min
const rows = Array.from({ length: (DAY_END - DAY_START) / 30 }, (_, i) => DAY_START + i * 30);
type Col = { key: string; date: DayKey; proId: string; label: string; sub: string; working: boolean };

export function Agenda({ toast }: { toast: (m: string, kind?: "ok" | "error") => void }) {
  const { state, dispatch } = useStore();
  const [mode, setMode] = useState<"dia" | "semana">("dia");
  const [date, setDate] = useState<DayKey>(today());
  const [proId, setProId] = useState(PROS[0].id);
  const [openId, setOpenId] = useState<string | null>(null);
  const [newAt, setNewAt] = useState<{ date: DayKey; start: number; proId: string } | null>(null);
  const [blocking, setBlocking] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const cols: Col[] = useMemo(() => {
    if (mode === "dia") return PROS.map((p) => ({ key: p.id, date, proId: p.id, label: p.name.replace(/^Dr[a]?\. /, ""), sub: p.title, working: p.days.includes(dow(date)) }));
    const w = startOfWeek(date);
    const p = pro(proId);
    return Array.from({ length: 6 }, (_, i) => addDays(w, i)).map((d) => ({ key: d, date: d, proId, label: shortDate(d), sub: p.days.includes(dow(d)) ? `${hhmm(p.from)}–${hhmm(p.to)}` : "No atiende", working: p.days.includes(dow(d)) }));
  }, [mode, date, proId]);

  const step = mode === "dia" ? 1 : 7;
  const shown = state.appointments.filter((a) => cols.some((c) => c.date === a.date && c.proId === a.proId) && a.status !== "cancelado");
  const open = state.appointments.find((a) => a.id === openId) ?? null;
  const close = useCallback(() => setOpenId(null), []);

  const drop = (c: Col, start: number) => {
    const a = state.appointments.find((x) => x.id === dragId);
    setDragId(null);
    if (!a) return;
    const err = conflict(state, c.proId, c.date, start, treatment(a.treatmentId).duration, a.id);
    if (err) return toast(`No se pudo mover: ${err.toLowerCase()}`, "error");
    if (!pro(c.proId).treatments.includes(a.treatmentId)) return toast(`${pro(c.proId).name} no realiza ${treatment(a.treatmentId).name.toLowerCase()}`, "error");
    dispatch({ type: "move", id: a.id, date: c.date, start, proId: c.proId });
    toast(`Turno movido al ${shortDate(c.date)} ${hhmm(start)} h. Se avisará al paciente.`);
  };

  const dayStats = (() => {
    const list = state.appointments.filter((a) => a.date === date && active(a));
    return { total: list.length, confirmed: list.filter((a) => a.status === "confirmado").length, pending: list.filter((a) => a.status === "pendiente").length };
  })();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-line bg-white p-1" role="radiogroup" aria-label="Vista">
            {(["dia", "semana"] as const).map((m) => (
              <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${mode === m ? "bg-teal text-white" : "text-muted"}`}>{m === "dia" ? "Día" : "Semana"}</button>
            ))}
          </div>
          <div className="inline-flex items-center rounded-xl border border-line bg-white">
            <button className="px-3 py-2 text-muted hover:text-ink" onClick={() => setDate(addDays(date, -step))} aria-label="Anterior">‹</button>
            <button className="border-x border-line px-3 py-2 text-sm font-semibold" onClick={() => setDate(today())}>Hoy</button>
            <button className="px-3 py-2 text-muted hover:text-ink" onClick={() => setDate(addDays(date, step))} aria-label="Siguiente">›</button>
          </div>
          {mode === "semana" && (
            <select value={proId} onChange={(e) => setProId(e.target.value)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium" aria-label="Profesional">
              {PROS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm" aria-label="Ir a fecha" />
        </div>
        <Btn onClick={() => setBlocking(true)}>Bloquear horario</Btn>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold">{mode === "dia" ? longDate(date) : `Semana del ${shortDate(startOfWeek(date))} · ${pro(proId).name}`}</h2>
        {mode === "dia" && <p className="text-sm text-muted">{dayStats.total} turnos · {dayStats.confirmed} confirmados · {dayStats.pending} sin confirmar</p>}
      </div>
      <p className="text-sm text-muted">Arrastrá un turno para moverlo. Hacé clic en un hueco libre para cargar un turno desde recepción.</p>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <div className="grid min-w-[760px]" style={{ gridTemplateColumns: `56px repeat(${cols.length}, minmax(0,1fr))` }}>
          <div className="sticky left-0 z-10 border-b border-line bg-white" />
          {cols.map((c) => (
            <div key={c.key} className={`border-b border-l border-line px-2 py-2.5 ${c.working ? "" : "bg-slate-50"}`}>
              <div className="flex items-center gap-2 text-sm font-semibold">
                {mode === "dia" && <span className="size-2.5 rounded-full" style={{ background: pro(c.proId).color }} />}{c.label}
              </div>
              <div className="text-xs text-muted">{c.sub}</div>
            </div>
          ))}
          <div className="sticky left-0 z-10 bg-white">
            {rows.map((m) => <div key={m} className="tabular h-10 pr-2 text-right text-[11px] text-muted" style={{ height: ROW }}>{m % 60 === 0 ? hhmm(m) : ""}</div>)}
          </div>
          {cols.map((c) => {
            const p = pro(c.proId);
            const blocks = state.blocks.filter((b) => b.proId === c.proId && b.date === c.date);
            return (
              <div key={c.key} className="relative border-l border-line">
                {rows.map((m) => {
                  const inHours = c.working && m >= p.from && m < p.to;
                  return (
                    <div key={m} style={{ height: ROW }}
                      className={`border-t ${m % 60 === 0 ? "border-line" : "border-line/40"} ${inHours ? "cursor-pointer hover:bg-mint/60" : "bg-[repeating-linear-gradient(135deg,#F3F7F7_0_6px,#FFFFFF_6px_12px)]"}`}
                      onClick={() => inHours && !conflict(state, c.proId, c.date, m, 30) && setNewAt({ date: c.date, start: m, proId: c.proId })}
                      onDragOver={(e) => inHours && e.preventDefault()}
                      onDrop={() => drop(c, m)} />
                  );
                })}
                {blocks.map((b) => (
                  <div key={b.id} className="absolute inset-x-1 flex items-start justify-between gap-1 rounded-lg bg-slate-200/90 p-1.5 text-xs text-slate-700" style={{ top: ((b.start - DAY_START) / 30) * ROW + 1, height: ((b.end - b.start) / 30) * ROW - 2 }}>
                    <span><b>Bloqueado</b><br />{b.reason}</span>
                    <button onClick={() => { dispatch({ type: "unblock", id: b.id }); toast("Bloqueo eliminado"); }} className="rounded px-1 hover:bg-white/70" aria-label={`Quitar bloqueo ${b.reason}`}>✕</button>
                  </div>
                ))}
                {shown.filter((a) => a.date === c.date && a.proId === c.proId).map((a) => <ApptBlock key={a.id} a={a} onOpen={() => setOpenId(a.id)} onDrag={() => setDragId(a.id)} />)}
              </div>
            );
          })}
        </div>
      </div>

      <Drawer open={!!open} onClose={close} title="Detalle del turno">
        {open && <ApptDetail a={open} onStatus={(s) => { dispatch({ type: "status", id: open.id, status: s }); toast(`Turno marcado como ${s}`); }} />}
      </Drawer>
      <Drawer open={!!newAt} onClose={() => setNewAt(null)} title="Nuevo turno (recepción)">
        {newAt && <NewAppt at={newAt} onDone={(msg, ok) => { toast(msg, ok ? "ok" : "error"); if (ok) setNewAt(null); }} />}
      </Drawer>
      <Drawer open={blocking} onClose={() => setBlocking(false)} title="Bloquear horario">
        <BlockForm date={date} onDone={(msg, ok) => { toast(msg, ok ? "ok" : "error"); if (ok) setBlocking(false); }} />
      </Drawer>
    </div>
  );
}

function ApptBlock({ a, onOpen, onDrag }: { a: Appointment; onOpen: () => void; onDrag: () => void }) {
  const { state } = useStore();
  const p = pro(a.proId), t = treatment(a.treatmentId);
  const patient = state.patients.find((x) => x.id === a.patientId);
  const h = (t.duration / 30) * ROW - 3;
  const dim = a.status === "ausente" || a.status === "asistió";
  return (
    <button draggable onDragStart={onDrag} onClick={onOpen}
      className={`absolute inset-x-1 overflow-hidden rounded-lg border-l-4 px-2 py-1 text-left text-xs shadow-sm transition-shadow hover:shadow-md ${dim ? "opacity-60" : ""}`}
      style={{ top: ((a.start - DAY_START) / 30) * ROW + 1.5, height: h, borderColor: p.color, background: `${p.color}1A` }}
      aria-label={`${hhmm(a.start)} ${patient?.name}, ${t.name}, ${a.status}`}>
      <div className="flex items-center justify-between gap-1">
        <span className="truncate font-semibold">{patient?.name}</span>
        {a.status === "pendiente" && <span className="size-2 shrink-0 rounded-full bg-amber-500" title="Sin confirmar" />}
        {a.status === "ausente" && <span className="shrink-0 font-bold text-bad">A</span>}
      </div>
      {h > 30 && <div className="truncate text-muted">{hhmm(a.start)} · {t.name}</div>}
    </button>
  );
}

function ApptDetail({ a, onStatus }: { a: Appointment; onStatus: (s: Status) => void }) {
  const { state } = useStore();
  const patient = state.patients.find((x) => x.id === a.patientId)!;
  const t = treatment(a.treatmentId);
  const past = state.appointments.filter((x) => x.patientId === a.patientId && x.id !== a.id && x.date < a.date).sort((x, y) => y.date.localeCompare(x.date));
  const absences = past.filter((x) => x.status === "ausente").length;
  const actions: { s: Status; label: string; variant?: "solid" | "danger" }[] = [
    { s: "confirmado", label: "Confirmado" }, { s: "asistió", label: "Asistió", variant: "solid" }, { s: "ausente", label: "Ausente" }, { s: "cancelado", label: "Cancelar turno", variant: "danger" },
  ];
  return (
    <div className="space-y-5 text-sm">
      <div className="rounded-2xl bg-mint p-4">
        <div className="flex items-center justify-between gap-2"><p className="text-base font-bold">{patient.name}</p><StatusBadge status={a.status} /></div>
        <p className="mt-1">{t.name} · {t.duration} min</p>
        <p className="text-muted">{longDate(a.date)} · {hhmm(a.start)}–{hhmm(end(a))} h · {pro(a.proId).name}</p>
        <p className="mt-2 text-xs text-muted">Origen: {a.source} · {a.reminded ? "Recordatorio enviado" : "Recordatorio pendiente"}</p>
      </div>
      <div className="flex flex-wrap gap-2">{actions.map((x) => <Btn key={x.s} variant={x.variant} onClick={() => onStatus(x.s)} disabled={a.status === x.s}>{x.label}</Btn>)}</div>
      <dl className="grid grid-cols-2 gap-3">
        <div><dt className="text-xs text-muted">Teléfono</dt><dd className="font-medium">{patient.phone}</dd></div>
        <div><dt className="text-xs text-muted">Cobertura</dt><dd className="font-medium">{patient.insurance}</dd></div>
        <div className="col-span-2"><dt className="text-xs text-muted">Email</dt><dd className="font-medium">{patient.email}</dd></div>
        {patient.notes && <div className="col-span-2 rounded-xl bg-amber-50 p-2.5 text-amber-900"><dt className="text-xs font-semibold">Nota de la ficha</dt><dd>{patient.notes}</dd></div>}
      </dl>
      <div>
        <h3 className="font-semibold">Historial ({past.length} turnos{absences ? `, ${absences} ausencias` : ""})</h3>
        <ul className="mt-2 divide-y divide-line">
          {past.slice(0, 5).map((x) => <li key={x.id} className="flex items-center justify-between py-2"><span>{shortDate(x.date)} · {treatment(x.treatmentId).name}</span><StatusBadge status={x.status} /></li>)}
          {!past.length && <li className="py-2 text-muted">Primer turno en la clínica.</li>}
        </ul>
        <a href={`#/pacientes?id=${patient.id}`} className="mt-2 inline-block font-semibold text-teal hover:underline">Ver ficha completa →</a>
      </div>
    </div>
  );
}

function NewAppt({ at, onDone }: { at: { date: DayKey; start: number; proId: string }; onDone: (m: string, ok: boolean) => void }) {
  const { state, dispatch } = useStore();
  const p = pro(at.proId);
  const [q, setQ] = useState("");
  const [patientId, setPatientId] = useState("");
  const [tr, setTr] = useState(p.treatments[0]);
  const matches = state.patients.filter((x) => q.length >= 2 && x.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  const save = () => {
    if (!patientId) return onDone("Elegí un paciente", false);
    const err = conflict(state, at.proId, at.date, at.start, treatment(tr).duration);
    if (err) return onDone(err, false);
    dispatch({ type: "book", appt: { patientId, proId: at.proId, treatmentId: tr, date: at.date, start: at.start, status: "confirmado", source: "recepción", reminded: false, notes: "" } });
    onDone("Turno cargado", true);
  };
  return (
    <div className="space-y-4 text-sm">
      <p className="rounded-xl bg-mint p-3">{longDate(at.date)} · {hhmm(at.start)} h · {p.name}</p>
      <Field label="Paciente" hint="Escribí al menos 2 letras">
        <input className={inputCls} value={q} onChange={(e) => { setQ(e.target.value); setPatientId(""); }} placeholder="Buscar por nombre" />
      </Field>
      {matches.length > 0 && !patientId && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {matches.map((m) => <li key={m.id}><button className="w-full px-3 py-2 text-left hover:bg-mint" onClick={() => { setPatientId(m.id); setQ(m.name); }}>{m.name} <span className="text-muted">· {m.phone}</span></button></li>)}
        </ul>
      )}
      <Field label="Tratamiento">
        <select className={inputCls} value={tr} onChange={(e) => setTr(e.target.value)}>{TREATMENTS.filter((t) => p.treatments.includes(t.id)).map((t) => <option key={t.id} value={t.id}>{t.name} ({t.duration} min)</option>)}</select>
      </Field>
      <Btn variant="solid" onClick={save} className="w-full">Guardar turno</Btn>
    </div>
  );
}

function BlockForm({ date, onDone }: { date: DayKey; onDone: (m: string, ok: boolean) => void }) {
  const { state, dispatch } = useStore();
  const [f, setF] = useState({ proId: PROS[0].id, date, from: "13:00", to: "15:00", reason: "Trámite personal" });
  const toMin = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const save = () => {
    const start = toMin(f.from), endM = toMin(f.to);
    if (endM <= start) return onDone("La hora de fin debe ser posterior al inicio", false);
    const clashes = state.appointments.filter((a) => active(a) && a.proId === f.proId && a.date === f.date && a.start < endM && end(a) > start).length;
    dispatch({ type: "block", block: { proId: f.proId, date: f.date, start, end: endM, reason: f.reason || "Bloqueado" } });
    onDone(clashes ? `Horario bloqueado. Atención: hay ${clashes} turno(s) para reprogramar.` : "Horario bloqueado", true);
  };
  return (
    <div className="space-y-4 text-sm">
      <Field label="Profesional"><select className={inputCls} value={f.proId} onChange={(e) => setF({ ...f, proId: e.target.value })}>{PROS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
      <Field label="Fecha"><input type="date" className={inputCls} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Desde"><input type="time" step={1800} className={inputCls} value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></Field>
        <Field label="Hasta"><input type="time" step={1800} className={inputCls} value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field>
      </div>
      <Field label="Motivo"><input className={inputCls} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></Field>
      <Btn variant="solid" onClick={save} className="w-full">Bloquear</Btn>
    </div>
  );
}
