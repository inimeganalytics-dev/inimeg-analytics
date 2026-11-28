import { PROS } from "../data/seed";
import { addDays, dow, hhmm, nowMinutes, startOfWeek, today } from "../lib/dates";
import { active, end, pro, treatment } from "../lib/agenda";
import { useStore } from "../lib/store";
import { Card, StatusBadge } from "../components/ui";

export function Panel() {
  const { state } = useStore();
  const t0 = today();
  const todays = state.appointments.filter((a) => a.date === t0 && active(a)).sort((a, b) => a.start - b.start);
  const now = nowMinutes();
  const next = todays.filter((a) => end(a) > now).slice(0, 6);

  // Ocupación de la semana: minutos reservados / minutos disponibles
  const w = startOfWeek(t0);
  let avail = 0, booked = 0;
  for (let i = 0; i < 6; i++) {
    const d = addDays(w, i);
    for (const p of PROS) if (p.days.includes(dow(d))) avail += p.to - p.from;
    booked += state.appointments.filter((a) => a.date === d && active(a)).reduce((s, a) => s + treatment(a.treatmentId).duration, 0);
  }
  // Ausentismo últimas 8 semanas, antes y después de los recordatorios (historia del demo)
  const past = state.appointments.filter((a) => a.date < t0 && a.date >= addDays(t0, -56) && a.status !== "cancelado");
  const rate = (list: typeof past) => list.filter((a) => a.status === "ausente").length / (list.length || 1);
  const noShow = rate(past.filter((a) => a.date >= addDays(t0, -28)));
  const noShowBefore = rate(past.filter((a) => a.date < addDays(t0, -28)));
  const online = state.appointments.filter((a) => a.date >= addDays(t0, -28) && a.source === "web").length / (state.appointments.filter((a) => a.date >= addDays(t0, -28)).length || 1);
  const nextDay = Array.from({ length: 10 }, (_, i) => addDays(t0, i + 1)).find((d) => state.appointments.some((a) => a.date === d)) ?? addDays(t0, 1);
  const pendingTomorrow = state.appointments.filter((a) => a.date === nextDay && a.status === "pendiente").length;
  const newPatients = state.patients.filter((p) => p.since >= addDays(t0, -30)).length;

  const byPro = PROS.map((p) => {
    const list = past.filter((a) => a.proId === p.id);
    return { p, n: list.length, abs: list.filter((a) => a.status === "ausente").length / (list.length || 1) };
  });

  const kpis = [
    { label: "Turnos hoy", value: String(todays.length), hint: `${todays.filter((a) => a.status === "confirmado").length} confirmados` },
    { label: "Ocupación de la semana", value: `${Math.round((booked / (avail || 1)) * 100)} %`, hint: `${Math.round(booked / 60)} de ${Math.round(avail / 60)} horas` },
    { label: "Ausentismo (4 semanas)", value: `${(noShow * 100).toFixed(1).replace(".", ",")} %`, hint: `Era ${(noShowBefore * 100).toFixed(0)} % antes de activar recordatorios` },
    { label: "Reservas online", value: `${Math.round(online * 100)} %`, hint: "de los turnos del último mes" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-line bg-card p-4">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">{k.label}</p>
            <p className="tabular mt-2 text-3xl font-bold tracking-tight">{k.value}</p>
            <p className="mt-1 text-xs text-muted">{k.hint}</p>
          </div>
        ))}
      </div>

      {pendingTomorrow > 0 && (
        <a href="#/recordatorios" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 hover:border-amber-300">
          <span><b>{pendingTomorrow} turnos del próximo día hábil sin confirmar.</b> Enviá los recordatorios por WhatsApp en un clic.</span>
          <span className="font-semibold">Ir a recordatorios →</span>
        </a>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <Card title="Próximos turnos de hoy" className="lg:col-span-3" action={<a href="#/agenda" className="text-sm font-semibold text-teal hover:underline">Abrir agenda</a>}>
          {next.length ? (
            <ul className="divide-y divide-line">
              {next.map((a) => {
                const p = state.patients.find((x) => x.id === a.patientId);
                return (
                  <li key={a.id} className="flex items-center gap-3 py-2.5">
                    <span className="tabular w-12 text-sm font-bold">{hhmm(a.start)}</span>
                    <span className="h-8 w-1 rounded-full" style={{ background: pro(a.proId).color }} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p?.name}</span><span className="block truncate text-xs text-muted">{treatment(a.treatmentId).name} · {pro(a.proId).name}</span></span>
                    <StatusBadge status={a.status} />
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-muted">No quedan turnos por hoy.</p>}
        </Card>
        <Card title="Por profesional" subtitle="Últimas 8 semanas" className="lg:col-span-2">
          <ul className="space-y-3">
            {byPro.map(({ p, n, abs }) => (
              <li key={p.id}>
                <div className="flex justify-between text-sm"><span className="font-semibold">{p.name}</span><span className="tabular text-muted">{n} turnos</span></div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-2 flex-1 rounded-full bg-mint"><div className="h-2 rounded-full" style={{ width: `${Math.min(100, abs * 400)}%`, background: abs > 0.1 ? "#C2412D" : p.color }} /></div>
                  <span className="tabular w-24 text-right text-xs text-muted">{(abs * 100).toFixed(0)} % ausentes</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">{newPatients} {newPatients === 1 ? "paciente nuevo" : "pacientes nuevos"} en los últimos 30 días.</p>
        </Card>
      </div>
    </div>
  );
}
