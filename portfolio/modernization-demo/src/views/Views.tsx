import { useMemo, useState } from "react";
import { Drawer } from "../components/Drawer";
import { dayLabel, dShort, finishDate, iso, product, schedule, startOfDay, WCS, workdays, type Order } from "../data/domain";
import { go, inputCls, type Loc } from "../lib/router";
import { useStore } from "../lib/store";
import { btnGhost, btnInk, card, orderColor } from "../lib/ui";

const DAYS = 10;
function usePlan() {
  const { state } = useStore();
  const days = useMemo(() => workdays(40, startOfDay()), []);
  const plan = useMemo(() => schedule(state.orders, state.rule, days), [state.orders, state.rule, days]);
  return { days, plan };
}
const progress = (o: Order) => { const tot = o.ops.reduce((s, x) => s + x.hours, 0); return tot ? o.ops.filter((x) => x.status === "hecha").reduce((s, x) => s + x.hours, 0) / tot : 0; };
const statusOf = (o: Order) => (o.ops.every((x) => x.status === "hecha") ? "terminada" : o.ops.some((x) => x.status !== "pendiente") ? "en proceso" : "planificada");

export function Panel() {
  const { state } = useStore();
  const { days, plan } = usePlan();
  const active = state.orders.filter((o) => statusOf(o) !== "terminada");
  const late = active.filter((o) => plan.late[o.id]);
  const avgLoad = WCS.reduce((s, w) => s + plan.load[w.id], 0) / WCS.length;
  const next = [...active].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 8);
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Panel de producción</h1>
      <p className="mt-1 max-w-3xl text-sm text-muted">Metalúrgica Ferro (ficticia) llevaba los pedidos en una planilla compartida y planificaba “de memoria”. Ahora cada pedido es una orden de producción con su recorrido por las máquinas y una fecha estimada de terminación.</p>
      {!state.imported && <a href="#/importar" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-ink p-5 text-white hover:bg-ink/90"><span><span className="block font-semibold">Paso 1: importar la planilla de pedidos</span><span className="text-sm text-white/70">Hay pedidos que todavía están solo en el Excel. Traelos al sistema en un minuto.</span></span><span className="rounded-md bg-ember px-3 py-2 text-sm font-semibold">Importar →</span></a>}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([["Órdenes activas", String(active.length), `${state.orders.filter((o) => o.source === "planilla").length} vinieron de la planilla`], ["Llegan a tiempo", `${active.length ? Math.round(((active.length - late.length) / active.length) * 100) : 100} %`, "según la planificación actual"], ["Atrasadas", String(late.length), late.length ? "revisá prioridades en Planificación" : "ninguna"], ["Carga de máquinas", `${Math.round(avgLoad * 100)} %`, `próximos ${DAYS} días hábiles`]] as const).map(([k, v, h], i) => <div key={k} className={`${card} p-4`}><p className="text-xs font-semibold tracking-wide text-muted uppercase">{k}</p><p className={`tabular mt-1 font-mono text-2xl font-semibold ${i === 2 && late.length ? "text-red-700" : ""}`}>{v}</p><p className="text-xs text-muted">{h}</p></div>)}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className={`${card} overflow-x-auto`}>
          <h2 className="px-4 pt-4 font-semibold">Próximas entregas</h2>
          <table className="mt-2 w-full min-w-[640px] text-sm"><thead className="border-y border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2">Pedido</th><th className="px-2 py-2">Cliente / producto</th><th className="px-2 py-2">Entrega</th><th className="px-2 py-2">Termina</th><th className="px-4 py-2">Avance</th></tr></thead>
            <tbody className="divide-y divide-line">{next.map((o) => <tr key={o.id} className="cursor-pointer hover:bg-bg" onClick={() => go("pedidos", { id: o.id })}><td className="px-4 py-2 font-mono">{o.number}</td><td className="px-2 py-2">{o.client}<span className="block text-xs text-muted">{o.qty} × {product(o.productId).name}</span></td><td className="px-2 py-2">{dShort(o.due)}</td><td className={`px-2 py-2 ${plan.late[o.id] ? "font-semibold text-red-700" : ""}`}>{dShort(iso(finishDate(plan.finish[o.id], days)))}{plan.late[o.id] && " · atrasada"}</td><td className="px-4 py-2"><div className="h-1.5 w-24 rounded-full bg-bg"><div className="h-1.5 rounded-full bg-ember" style={{ width: `${progress(o) * 100}%` }} /></div></td></tr>)}</tbody></table>
        </section>
        <section className={`${card} p-4`}>
          <h2 className="font-semibold">Carga por máquina</h2><p className="text-xs text-muted">Próximos {DAYS} días hábiles</p>
          <ul className="mt-3 space-y-3 text-sm">{WCS.map((w) => <li key={w.id}><div className="flex justify-between"><span>{w.name}</span><span className={`tabular font-mono ${plan.load[w.id] > 0.9 ? "text-red-700" : "text-muted"}`}>{Math.round(plan.load[w.id] * 100)} %</span></div><div className="mt-1 h-2 rounded-full bg-bg"><div className="h-2 rounded-full" style={{ width: `${Math.min(100, plan.load[w.id] * 100)}%`, background: w.color }} /></div></li>)}</ul>
          <div className="mt-5 rounded-md bg-bg p-3 text-xs text-muted"><p className="font-semibold text-ink">Antes y después</p><p className="mt-1">Antes: una planilla con filas repetidas, fechas escritas a mano y ninguna forma de saber si un pedido llegaba. Ahora: órdenes con recorrido, fecha estimada y alertas de atraso.</p></div>
        </section>
      </div>
    </>
  );
}

export function Orders({ loc }: { loc: Loc }) {
  const { state } = useStore();
  const { days, plan } = usePlan();
  const [q, setQ] = useState("");
  const [st, setSt] = useState("activas");
  const rows = [...state.orders].sort((a, b) => a.due.localeCompare(b.due)).filter((o) => { const s = statusOf(o); return (st === "todas" || (st === "activas" ? s !== "terminada" : s === st)) && (!q || `${o.number} ${o.client} ${product(o.productId).name}`.toLowerCase().includes(q.toLowerCase())); });
  const open = state.orders.find((o) => o.id === loc.q.get("id"));
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Órdenes de producción</h1>
      <div className="mt-4 mb-4 flex flex-wrap gap-2">
        <input aria-label="Buscar" className={`${inputCls} max-w-xs`} placeholder="Pedido, cliente o producto" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Estado" className={`${inputCls} w-auto`} value={st} onChange={(e) => setSt(e.target.value)}><option value="activas">Activas</option><option value="planificada">Planificadas</option><option value="en proceso">En proceso</option><option value="terminada">Terminadas</option><option value="todas">Todas</option></select>
        <span className="self-center text-sm text-muted">{rows.length} órdenes</span>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[860px] text-sm"><thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2">Pedido</th><th className="px-2 py-2">Cliente</th><th className="px-2 py-2">Producto</th><th className="px-2 py-2 text-right">Cant.</th><th className="px-2 py-2">Entrega</th><th className="px-2 py-2">Termina</th><th className="px-2 py-2">Estado</th><th className="px-4 py-2">Origen</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((o) => { const s = statusOf(o); return <tr key={o.id} className="cursor-pointer hover:bg-bg" onClick={() => go("pedidos", { id: o.id })}><td className="px-4 py-2 font-mono font-semibold"><span className="mr-2 inline-block size-2.5 rounded-sm" style={{ background: orderColor(o.number) }} />{o.number}</td><td className="px-2 py-2">{o.client}</td><td className="px-2 py-2">{product(o.productId).name}</td><td className="tabular px-2 py-2 text-right font-mono">{o.qty}</td><td className="px-2 py-2">{dShort(o.due)}</td><td className={`px-2 py-2 ${plan.late[o.id] ? "font-semibold text-red-700" : ""}`}>{s === "terminada" ? "—" : dShort(iso(finishDate(plan.finish[o.id], days)))}</td><td className="px-2 py-2"><span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${s === "terminada" ? "bg-emerald-50 text-emerald-800" : s === "en proceso" ? "bg-sky-50 text-sky-800" : "bg-stone-100 text-stone-700"}`}>{s}</span>{plan.late[o.id] && <span className="ml-1 rounded bg-red-50 px-1.5 py-0.5 text-xs font-semibold text-red-800">atrasada</span>}</td><td className="px-4 py-2 text-xs text-muted">{o.source === "planilla" ? "📊 planilla" : "sistema"}</td></tr>; })}</tbody></table>
      </div>
      <Drawer open={!!open} onClose={() => go("pedidos")} title={open ? `Pedido ${open.number} · ${open.client}` : ""}>{open && <OrderDetail o={open} />}</Drawer>
    </>
  );
}

function OrderDetail({ o }: { o: Order }) {
  const { dispatch } = useStore();
  const { days, plan } = usePlan();
  const p = product(o.productId);
  return (
    <div className="space-y-4 text-sm">
      <dl className="grid grid-cols-2 gap-3 rounded-md bg-bg p-4">
        <div><dt className="text-xs text-muted">Producto</dt><dd className="font-semibold">{p.name}</dd></div><div><dt className="text-xs text-muted">Cantidad</dt><dd className="font-mono font-semibold">{o.qty}</dd></div>
        <div><dt className="text-xs text-muted">Material</dt><dd>{p.material}</dd></div><div><dt className="text-xs text-muted">Entrega pedida</dt><dd className="font-semibold">{dShort(o.due)}</dd></div>
        {plan.finish[o.id] !== undefined && <div className="col-span-2"><dt className="text-xs text-muted">Terminación estimada</dt><dd className={`font-semibold ${plan.late[o.id] ? "text-red-700" : "text-emerald-700"}`}>{dShort(iso(finishDate(plan.finish[o.id], days)))} {plan.late[o.id] ? "· no llega a la fecha pedida" : "· llega a tiempo"}</dd></div>}
        {o.notes && <div className="col-span-2"><dt className="text-xs text-muted">Observaciones</dt><dd>{o.notes}</dd></div>}
      </dl>
      <div><h3 className="font-semibold">Recorrido</h3>
        <ol className="mt-2 space-y-2">{o.ops.map((op, i) => { const w = WCS.find((x) => x.id === op.wc)!; const slot = plan.slots.find((s) => s.orderId === o.id && s.opIndex === i); const prevDone = o.ops.slice(0, i).every((x) => x.status === "hecha"); return (
          <li key={i} className="flex items-center gap-3 rounded-md border border-line p-2.5">
            <span className={`grid size-7 place-items-center rounded-full text-xs font-bold text-white ${op.status === "hecha" ? "bg-emerald-600" : op.status === "en curso" ? "bg-sky-600" : "bg-stone-300"}`}>{op.status === "hecha" ? "✓" : i + 1}</span>
            <span className="flex-1"><span className="font-medium" style={{ color: w.color }}>{w.name}</span><span className="block text-xs text-muted">{op.hours} h{slot && ` · ${dayLabel(days[Math.floor(slot.start)])}${Math.floor(slot.end - 1e-6) !== Math.floor(slot.start) ? ` a ${dayLabel(days[Math.floor(slot.end - 1e-6)])}` : ""}`}</span></span>
            {op.status === "pendiente" && prevDone && <button className={`${btnGhost} px-2.5 py-1 text-xs`} onClick={() => dispatch({ type: "op", orderId: o.id, opIndex: i, status: "en curso" })}>Iniciar</button>}
            {op.status === "en curso" && <button className={`${btnInk} px-2.5 py-1 text-xs`} onClick={() => dispatch({ type: "op", orderId: o.id, opIndex: i, status: "hecha" })}>Terminar</button>}
          </li>); })}</ol>
      </div>
      <p className="text-xs text-muted">Tiempos = preparación + tiempo por unidad × cantidad, según la ruta del producto.{o.source === "planilla" && " Creada desde la planilla importada."}</p>
    </div>
  );
}

export function Plan() {
  const { state, dispatch } = useStore();
  const { days, plan } = usePlan();
  const [hover, setHover] = useState<string | null>(null);
  const byId = Object.fromEntries(state.orders.map((o) => [o.id, o]));
  const W = 100 / DAYS;
  const today = iso(startOfDay());
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Planificación por máquina</h1><p className="mt-1 max-w-3xl text-sm text-muted">Cada orden recorre sus máquinas en orden; cada máquina hace una tarea a la vez. Se recalcula al instante cuando cambia una prioridad, se importa un pedido o la planta termina una tarea.</p></div>
        <label className="text-sm"><span className="mr-2 font-semibold">Secuenciar por</span><select className={`${inputCls} w-auto`} value={state.rule} onChange={(e) => dispatch({ type: "rule", rule: e.target.value as "entrega" | "manual" })}><option value="entrega">Fecha de entrega</option><option value="manual">Prioridad manual</option></select></label>
      </div>
      <section className={`${card} mt-4 overflow-x-auto p-4`}>
        <div className="min-w-[900px]">
          <div className="ml-40 grid text-xs text-muted" style={{ gridTemplateColumns: `repeat(${DAYS}, 1fr)` }}>{days.slice(0, DAYS).map((d) => <span key={iso(d)} className={`border-l border-line pl-1.5 ${iso(d) === today ? "font-semibold text-ember" : ""}`}>{dayLabel(d)}</span>)}</div>
          {WCS.map((w) => (
            <div key={w.id} className="mt-2 flex items-stretch gap-2">
              <div className="w-38 shrink-0 text-sm"><span className="font-semibold">{w.name}</span><span className="block text-xs text-muted">{w.hoursPerDay} h/día · {Math.round(plan.load[w.id] * 100)} %</span></div>
              <div className="relative h-12 flex-1 rounded bg-bg">
                {days.slice(0, DAYS).map((_, i) => <span key={i} className="absolute top-0 bottom-0 border-l border-line" style={{ left: `${i * W}%` }} />)}
                {plan.slots.filter((s) => s.wc === w.id && s.start < DAYS).map((s) => { const o = byId[s.orderId]; const late = plan.late[s.orderId]; const dim = hover && hover !== s.orderId; return (
                  <button key={`${s.orderId}-${s.opIndex}`} onMouseEnter={() => setHover(s.orderId)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.orderId)} onBlur={() => setHover(null)} onClick={() => go("pedidos", { id: s.orderId })}
                    title={`Pedido ${o.number} · ${o.client} · ${product(o.productId).name} · ${o.ops[s.opIndex].hours} h${late ? " · ATRASADA" : ""}`}
                    className={`absolute top-1 bottom-1 overflow-hidden rounded px-1 text-left font-mono text-[10px] leading-tight font-semibold text-white transition ${late ? "ring-2 ring-red-600 ring-offset-1" : ""} ${dim ? "opacity-25" : ""} ${s.status === "en curso" ? "bg-[repeating-linear-gradient(45deg,transparent_0_6px,rgba(255,255,255,.25)_6px_12px)]" : ""}`}
                    style={{ left: `${s.start * W}%`, width: `max(3px, calc(${(Math.min(s.end, DAYS) - s.start) * W}% - 2px))`, backgroundColor: orderColor(o.number) }}>{(s.end - s.start) * W > 4 ? o.number : ""}</button>); })}
              </div>
            </div>
          ))}
          <div className="mt-2 flex items-stretch gap-2"><div className="w-38 shrink-0 text-xs font-semibold text-muted">Entregas</div>
            <div className="relative h-7 flex-1">{state.orders.filter((o) => plan.finish[o.id] !== undefined).map((o) => { const di = plan.dueIdx(o.due); if (di > DAYS) return null; return <span key={o.id} title={`Entrega pedido ${o.number}: ${dShort(o.due)}`} className={`absolute top-0 -ml-1.5 grid size-3 rotate-45 ${plan.late[o.id] ? "bg-red-600" : "bg-ink"} ${hover && hover !== o.id ? "opacity-20" : ""}`} style={{ left: `${di * W}%` }} />; })}</div>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted">Pasá el mouse por una barra para ver el recorrido completo de esa orden. Borde rojo = la orden no llega a la fecha pedida. Rombo = fecha de entrega. Rayado = tarea en curso.</p>
      </section>
      <section className={`${card} mt-4 overflow-x-auto`}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4"><h2 className="font-semibold">Secuencia de órdenes</h2><span className="text-xs text-muted">Mover una orden cambia a prioridad manual</span></div>
        <table className="mt-2 w-full min-w-[720px] text-sm"><thead className="border-y border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2">#</th><th className="px-2 py-2">Pedido</th><th className="px-2 py-2">Cliente / producto</th><th className="px-2 py-2">Entrega</th><th className="px-2 py-2">Termina</th><th className="px-4 py-2 text-right">Prioridad</th></tr></thead>
          <tbody className="divide-y divide-line">{plan.order.map((id, i) => { const o = byId[id]; return (
            <tr key={id} onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)} className={hover === id ? "bg-bg" : ""}>
              <td className="tabular px-4 py-2 font-mono text-muted">{i + 1}</td>
              <td className="px-2 py-2 font-mono font-semibold"><span className="mr-2 inline-block size-2.5 rounded-sm" style={{ background: orderColor(o.number) }} />{o.number}</td>
              <td className="px-2 py-2">{o.client}<span className="block text-xs text-muted">{o.qty} × {product(o.productId).name}</span></td>
              <td className="px-2 py-2">{dShort(o.due)}</td>
              <td className={`px-2 py-2 ${plan.late[id] ? "font-semibold text-red-700" : "text-emerald-700"}`}>{dShort(iso(finishDate(plan.finish[id], days)))}{plan.late[id] ? " · atrasada" : ""}</td>
              <td className="px-4 py-2 text-right"><button className={`${btnGhost} px-2 py-1`} disabled={i === 0} onClick={() => dispatch({ type: "move", id, dir: -1, order: plan.order })} aria-label={`Subir pedido ${o.number}`}>↑</button> <button className={`${btnGhost} px-2 py-1`} disabled={i === plan.order.length - 1} onClick={() => dispatch({ type: "move", id, dir: 1, order: plan.order })} aria-label={`Bajar pedido ${o.number}`}>↓</button></td>
            </tr>); })}</tbody></table>
      </section>
    </>
  );
}

export function Plant() {
  const { state, dispatch } = useStore();
  const { plan } = usePlan();
  const byId = Object.fromEntries(state.orders.map((o) => [o.id, o]));
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Tablero de planta</h1>
      <p className="mt-1 max-w-3xl text-sm text-muted">Lo que ve cada puesto en una tablet: qué hacer ahora y qué viene después, en el orden de la planificación. Al terminar una tarea, la orden pasa al puesto siguiente y el plan se recalcula.</p>
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        {WCS.map((w) => {
          const queue = plan.slots.filter((s) => s.wc === w.id).sort((a, b) => a.start - b.start);
          return (
            <section key={w.id} className={`${card} overflow-hidden`}>
              <h2 className="px-3 py-2.5 font-semibold text-white" style={{ background: w.color }}>{w.name}</h2>
              <ul className="divide-y divide-line">{queue.slice(0, 6).map((s, k) => { const o = byId[s.orderId]; const op = o.ops[s.opIndex]; const ready = o.ops.slice(0, s.opIndex).every((x) => x.status === "hecha"); return (
                <li key={`${s.orderId}-${s.opIndex}`} className={`p-3 text-sm ${k === 0 ? "bg-bg" : ""}`}>
                  <div className="flex items-center justify-between"><span className="font-mono font-semibold">{o.number}</span><span className="tabular font-mono text-xs text-muted">{op.hours} h</span></div>
                  <p className="text-xs">{o.qty} × {product(o.productId).name}</p>
                  <p className="text-xs text-muted">{o.client}</p>
                  {op.status === "en curso" ? <button className={`${btnInk} mt-2 w-full py-1.5 text-xs`} onClick={() => dispatch({ type: "op", orderId: o.id, opIndex: s.opIndex, status: "hecha" })}>Terminar</button>
                    : ready ? <button className={`${btnGhost} mt-2 w-full py-1.5 text-xs`} onClick={() => dispatch({ type: "op", orderId: o.id, opIndex: s.opIndex, status: "en curso" })}>Iniciar</button>
                    : <p className="mt-2 text-xs text-muted">Espera el puesto anterior</p>}
                </li>); })}</ul>
              {!queue.length && <p className="p-3 text-sm text-muted">Sin tareas.</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
