import { Badge, Kpi, PageHeader } from "../components/ui";
import { addDays, iso, startOfDay } from "../data/seed";
import { card, dShort, dt, nextRunLabel } from "../lib/format";
import { useStore } from "../lib/store";

export function Panel() {
  const { state, dispatch } = useStore();
  const today = startOfDay();
  const from = addDays(today, -30).toISOString();
  const runs = state.runs.filter((r) => r.at >= from);
  const flowOf = (id: string) => state.flows.find((f) => f.id === id);
  const items = runs.reduce((s, r) => s + r.okItems, 0);
  const minutes = runs.reduce((s, r) => s + r.okItems * (flowOf(r.flowId)?.manualMinutes ?? 0), 0);
  const ok = runs.filter((r) => r.status === "ok").length;
  const days = Array.from({ length: 30 }, (_, i) => iso(addDays(today, i - 29)));
  const byDay = days.map((d) => { const rs = runs.filter((r) => r.at.slice(0, 10) === d || iso(new Date(r.at)) === d); return { d, ok: rs.filter((r) => r.status === "ok").length, bad: rs.filter((r) => r.status !== "ok").length }; });
  const max = Math.max(...byDay.map((x) => x.ok + x.bad), 1);
  const week = state.dues.filter((d) => !d.done && d.date >= iso(today) && d.date <= iso(addDays(today, 7)));
  const openTasks = state.tasks.filter((t) => !t.done);
  return (
    <>
      <PageHeader title="Panel de automatizaciones" sub="Lo que el estudio dejó de hacer a mano en los últimos 30 días. Las horas son una estimación: casos procesados × minutos que lleva cada uno a mano (se ajusta en cada flujo)." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Ejecuciones" value={String(runs.length)} hint="últimos 30 días" />
        <Kpi label="Casos procesados" value={String(items)} hint="avisos, comprobantes, movimientos y altas" />
        <Kpi label="Horas ahorradas" value={`≈ ${Math.round(minutes / 60)} h`} hint="estimación según minutos por caso" />
        <Kpi label="Sin observaciones" value={`${runs.length ? Math.round((ok / runs.length) * 100) : 0} %`} hint="ejecuciones completas" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className={`${card} p-5`}>
          <div className="flex items-center justify-between"><h2 className="font-bold">Ejecuciones por día</h2><span className="flex gap-3 text-xs text-muted"><span><span className="mr-1 inline-block size-2.5 rounded-sm bg-teal" />Completas</span><span><span className="mr-1 inline-block size-2.5 rounded-sm bg-amber-400" />Con observaciones</span></span></div>
          <svg viewBox="0 0 600 160" className="mt-4 w-full" role="img" aria-label="Gráfico de ejecuciones diarias">
            {[0, 0.5, 1].map((g) => <line key={g} x1="0" x2="600" y1={140 - g * 125} y2={140 - g * 125} stroke="#E2E7EE" />)}
            {byDay.map((x, i) => { const w = 600 / 30; const hOk = (x.ok / max) * 125; const hBad = (x.bad / max) * 125; return (
              <g key={x.d}><title>{`${dShort(x.d)}: ${x.ok + x.bad} ejecuciones`}</title>
                <rect x={i * w + 3} y={140 - hOk} width={w - 6} height={hOk} rx="2" fill="#0E7C74" />
                <rect x={i * w + 3} y={140 - hOk - hBad} width={w - 6} height={hBad} rx="2" fill="#FBBF24" />
                {i % 5 === 0 && <text x={i === 0 ? 2 : i * w + w / 2} y="156" fontSize="10" textAnchor={i === 0 ? "start" : "middle"} fill="#5C6B80">{dShort(x.d)}</text>}
              </g>); })}
          </svg>
        </section>
        <section className={`${card} p-5`}>
          <h2 className="font-bold">Flujos</h2>
          <ul className="mt-3 divide-y divide-line">{state.flows.map((f) => (
            <li key={f.id} className="py-2.5"><a href={`#/flujos/${f.id}`} className="flex items-center justify-between gap-2 hover:text-teal"><span className="font-semibold">{f.name}</span><span className={`size-2 rounded-full ${f.active ? "bg-emerald-500" : "bg-slate-300"}`} aria-label={f.active ? "Activo" : "Pausado"} /></a><p className="text-xs text-muted">{nextRunLabel(f)}</p></li>
          ))}</ul>
        </section>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className={`${card} p-5 lg:col-span-1`}>
          <div className="flex items-center justify-between"><h2 className="font-bold">Últimas ejecuciones</h2><a href="#/ejecuciones" className="text-xs font-semibold text-teal hover:underline">Ver registro</a></div>
          <ul className="mt-3 divide-y divide-line">{state.runs.slice(0, 7).map((r) => (
            <li key={r.id}><a href={`#/ejecuciones?run=${r.id}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-teal"><span className="min-w-0"><span className="block truncate font-medium">{flowOf(r.flowId)?.name}</span><span className="text-xs text-muted">{dt(r.at)} · {r.items} casos</span></span><Badge status={r.status} /></a></li>
          ))}</ul>
        </section>
        <section className={`${card} p-5`}>
          <h2 className="font-bold">Tareas generadas</h2>
          <p className="text-xs text-muted">{openTasks.length} abiertas</p>
          <ul className="mt-3 space-y-2">{state.tasks.slice(0, 7).map((t) => (
            <li key={t.id} className="flex items-start gap-2 text-sm"><input type="checkbox" id={t.id} checked={t.done} onChange={() => dispatch({ type: "task", id: t.id })} className="mt-0.5 size-4 accent-[#0E7C74]" /><label htmlFor={t.id} className={t.done ? "text-muted line-through" : ""}>{t.text}<span className="block text-xs text-muted">{state.staff.find((s) => s.id === t.staffId)?.name} · {dt(t.at)}</span></label></li>
          ))}</ul>
        </section>
        <section className={`${card} p-5`}>
          <div className="flex items-center justify-between"><h2 className="font-bold">Vencimientos de la semana</h2><a href="#/vencimientos" className="text-xs font-semibold text-teal hover:underline">Calendario</a></div>
          <p className="mt-1 text-3xl font-extrabold tabular">{week.length}</p>
          <p className="text-xs text-muted">de {new Set(week.map((d) => d.clientId)).size} clientes en los próximos 7 días</p>
          <ul className="mt-3 space-y-1.5 text-sm">{Object.entries(week.reduce<Record<string, number>>((acc, d) => ({ ...acc, [d.obligation]: (acc[d.obligation] ?? 0) + 1 }), {})).map(([o, n]) => <li key={o} className="flex justify-between"><span>{o}</span><span className="tabular text-muted">{n}</span></li>)}</ul>
          {state.inbox.length > 0 && <a href="#/comprobantes" className="mt-4 block rounded-lg bg-mint px-3 py-2 text-sm text-teal-2 hover:bg-teal hover:text-white">📥 {state.inbox.length} comprobantes esperando en la bandeja</a>}
        </section>
      </div>
    </>
  );
}
