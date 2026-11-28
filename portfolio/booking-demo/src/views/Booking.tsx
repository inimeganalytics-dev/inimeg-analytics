import { useMemo, useState } from "react";
import { z } from "zod";
import { CLINIC, INSURANCES, PROS, TREATMENTS } from "../data/seed";
import { addDays, dayNum, hhmm, longDate, today, type DayKey } from "../lib/dates";
import { freeSlots, pro, treatment } from "../lib/agenda";
import { useStore } from "../lib/store";
import { Btn, Field } from "../components/ui";
import { inputCls } from "../lib/styles";

const schema = z.object({
  name: z.string().trim().min(3, "Ingresá nombre y apellido").max(80),
  phone: z.string().trim().regex(/^[\d\s+()-]{8,20}$/, "Ingresá un teléfono válido"),
  email: z.string().trim().email("Ingresá un email válido"),
  insurance: z.string(),
  notes: z.string().max(300, "Máximo 300 caracteres").optional(),
});
type Form = z.infer<typeof schema>;
const money = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

export function Booking() {
  const { state, dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [tr, setTr] = useState<string | null>(null);
  const [proId, setProId] = useState<string | "any" | null>(null);
  const [date, setDate] = useState<DayKey | null>(null);
  const [slot, setSlot] = useState<{ start: number; proId: string } | null>(null);
  const [form, setForm] = useState<Form>({ name: "", phone: "", email: "", insurance: "Particular", notes: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [done, setDone] = useState<string | null>(null);

  const t = tr ? treatment(tr) : null;
  const pros = PROS.filter((p) => tr && p.treatments.includes(tr));
  const candidates = proId === "any" ? pros : pros.filter((p) => p.id === proId);
  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(today(), i)), []);
  const slotsFor = (d: DayKey) => (t ? candidates.flatMap((p) => freeSlots(state, p.id, d, t.duration).map((start) => ({ start, proId: p.id }))) : []);
  const slots = date ? slotsFor(date).sort((a, b) => a.start - b.start) : [];
  const uniqueSlots = slots.filter((s, i) => proId !== "any" || slots.findIndex((x) => x.start === s.start) === i);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]))); return; }
    if (!slot || !date || !tr) return;
    const code = `ALB-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    dispatch({ type: "book", appt: { patientId: "", proId: slot.proId, treatmentId: tr, date, start: slot.start, status: "pendiente", source: "web", reminded: false, notes: (r.data.notes ?? "") + ` [${code}]` }, patient: { name: r.data.name, phone: r.data.phone, email: r.data.email, insurance: r.data.insurance, since: today(), notes: "" } });
    setDone(code);
  };
  const restart = () => { setStep(0); setTr(null); setProId(null); setDate(null); setSlot(null); setDone(null); setForm({ name: "", phone: "", email: "", insurance: "Particular", notes: "" }); };

  if (done && slot && date && t) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-6 text-center sm:p-10">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-2xl text-good" aria-hidden>✓</div>
        <h1 className="mt-4 text-2xl font-bold">¡Turno reservado!</h1>
        <p className="mt-2 text-muted">Te enviamos la confirmación por email y te vamos a recordar el turno por WhatsApp 24 horas antes.</p>
        <dl className="mt-6 space-y-2 rounded-2xl bg-mint p-4 text-left text-sm">
          <div className="flex justify-between gap-3"><dt className="text-muted">Tratamiento</dt><dd className="font-semibold">{t.name}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted">Profesional</dt><dd className="font-semibold">{pro(slot.proId).name}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted">Cuándo</dt><dd className="font-semibold">{longDate(date)}, {hhmm(slot.start)} h</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted">Dónde</dt><dd className="text-right font-semibold">{CLINIC.address}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted">Código</dt><dd className="font-mono font-semibold">{done}</dd></div>
        </dl>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Btn onClick={restart}>Reservar otro turno</Btn>
          <a href="#/agenda" className="inline-flex items-center rounded-xl bg-teal px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-2">Verlo en la agenda de la clínica →</a>
        </div>
      </div>
    );
  }

  const steps = ["Tratamiento", "Profesional", "Día y hora", "Tus datos"];
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 text-center">
        <p className="text-sm font-semibold tracking-wide text-teal uppercase">{CLINIC.name} · {CLINIC.tagline}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Reservá tu turno online</h1>
        <p className="mt-2 text-muted">En menos de un minuto, las 24 horas. Sin llamar ni esperar respuesta.</p>
      </div>
      <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Pasos">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <button disabled={i > step} onClick={() => setStep(i)} className="w-full text-left disabled:cursor-default">
              <div className={`h-1.5 rounded-full ${i <= step ? "bg-teal" : "bg-line"}`} />
              <span className={`mt-1.5 block text-xs font-medium sm:text-sm ${i === step ? "text-ink" : "text-muted"}`}>{i + 1}. {s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="rounded-3xl border border-line bg-white p-4 sm:p-6">
        {step === 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {TREATMENTS.filter((x) => x.online).map((x) => (
              <button key={x.id} onClick={() => { setTr(x.id); setProId(null); setDate(null); setSlot(null); setStep(1); }}
                className={`rounded-2xl border p-4 text-left transition-colors hover:border-teal ${tr === x.id ? "border-teal bg-mint" : "border-line"}`}>
                <span className="block font-semibold">{x.name}</span>
                <span className="mt-1 block text-sm text-muted">{x.duration} min · desde {money(x.price)}</span>
              </button>
            ))}
            <p className="text-sm text-muted sm:col-span-2">¿Necesitás un tratamiento de conducto o un arreglo? Primero reservá una consulta: el profesional arma el plan y la recepción agenda las sesiones.</p>
          </div>
        )}

        {step === 1 && t && (
          <div className="grid gap-3 sm:grid-cols-2">
            <button onClick={() => { setProId("any"); setStep(2); }} className="rounded-2xl border border-dashed border-teal/50 p-4 text-left hover:border-teal">
              <span className="block font-semibold">Primer turno disponible</span>
              <span className="mt-1 block text-sm text-muted">Con cualquiera de los {pros.length} profesionales</span>
            </button>
            {pros.map((p) => (
              <button key={p.id} onClick={() => { setProId(p.id); setStep(2); }} className={`flex items-center gap-3 rounded-2xl border p-4 text-left hover:border-teal ${proId === p.id ? "border-teal bg-mint" : "border-line"}`}>
                <span className="grid size-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white" style={{ background: p.color }} aria-hidden>{p.name.split(" ").slice(1).map((w) => w[0]).join("")}</span>
                <span><span className="block font-semibold">{p.name}</span><span className="block text-sm text-muted">{p.title}</span></span>
              </button>
            ))}
          </div>
        )}

        {step === 2 && t && (
          <div>
            <h2 className="font-semibold">Elegí el día</h2>
            <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2">
              {days.map((d) => {
                const n = slotsFor(d).length;
                return (
                  <button key={d} disabled={!n} onClick={() => { setDate(d); setSlot(null); }}
                    className={`min-w-[74px] rounded-2xl border px-2 py-2.5 text-center text-sm transition-colors disabled:opacity-40 ${date === d ? "border-teal bg-teal text-white" : "border-line hover:border-teal"}`}>
                    <span className="block font-semibold">{dayNum(d)}</span>
                    <span className={`block text-xs ${date === d ? "text-white/80" : "text-muted"}`}>{n ? `${n} libres` : "sin turnos"}</span>
                  </button>
                );
              })}
            </div>
            {date && (
              <>
                <h2 className="mt-4 font-semibold">Horarios del {longDate(date).toLowerCase()}</h2>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {uniqueSlots.map((s) => (
                    <button key={`${s.proId}-${s.start}`} onClick={() => { setSlot(s); setStep(3); }}
                      className={`tabular rounded-xl border py-2.5 text-sm font-semibold hover:border-teal ${slot?.start === s.start && slot.proId === s.proId ? "border-teal bg-mint" : "border-line"}`}>
                      {hhmm(s.start)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {step === 3 && t && slot && date && (
          <form onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-5">
            <div className="grid gap-4 md:col-span-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><Field label="Nombre y apellido" error={errors.name}><input className={inputCls} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field></div>
              <Field label="Celular (WhatsApp)" error={errors.phone}><input className={inputCls} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="11 5555-5555" /></Field>
              <Field label="Email" error={errors.email}><input className={inputCls} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Cobertura"><select className={inputCls} value={form.insurance} onChange={(e) => setForm({ ...form, insurance: e.target.value })}>{INSURANCES.map((i) => <option key={i}>{i}</option>)}</select></Field>
              <div className="sm:col-span-2"><Field label="¿Algo que debamos saber? (opcional)" error={errors.notes}><textarea className={inputCls} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field></div>
            </div>
            <aside className="rounded-2xl bg-mint p-4 text-sm md:col-span-2">
              <h2 className="font-semibold">Tu turno</h2>
              <p className="mt-2">{t.name}</p>
              <p className="text-muted">{pro(slot.proId).name}</p>
              <p className="mt-2 font-semibold">{longDate(date)} · {hhmm(slot.start)} h</p>
              <p className="text-muted">{t.duration} minutos · {CLINIC.address}</p>
              <Btn type="submit" variant="solid" className="mt-4 w-full">Confirmar turno</Btn>
              <p className="mt-2 text-xs text-muted">Demo: no se envían mensajes reales. Usá datos inventados.</p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
