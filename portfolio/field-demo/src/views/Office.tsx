import { useState } from "react";
import { Drawer } from "../components/Drawer";
import { Pill } from "../components/ui";
import { addDays, iso, startOfDay, type OStatus, type OType, type Order } from "../data/seed";
import { btnGhost, btnInk, btnPrimary, cap, card, dShort, hm, money, orderTotals, TYPE_ICON } from "../lib/format";
import { go, inputCls, type Loc } from "../lib/router";
import { useStore } from "../lib/store";

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

export function Board({ onOpen }: { onOpen: (id: string) => void }) {
  const { state, dispatch } = useStore();
  const [day, setDay] = useState(iso(startOfDay()));
  const orders = state.orders.filter((o) => o.date === day);
  const unassigned = state.orders.filter((o) => !o.techId && o.status === "nueva").sort((a, b) => (a.type === "Urgencia" ? -1 : 0) - (b.type === "Urgencia" ? -1 : 0));
  const count = (s: OStatus) => orders.filter((o) => o.status === s).length;
  const client = (id: string) => state.clients.find((c) => c.id === id)!;
  const nowPct = ((new Date().getHours() + new Date().getMinutes() / 60 - 8) / 12) * 100;
  const isToday = day === iso(startOfDay());
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Despacho</h1><p className="text-sm text-muted">Agenda de cada técnico y órdenes por asignar. Lo que el técnico hace en su app aparece acá al sincronizar.</p></div>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2].map((o) => { const d = iso(addDays(startOfDay(), o)); return <button key={d} onClick={() => setDay(d)} aria-pressed={day === d} className={`rounded-lg px-3 py-2 text-sm font-semibold ${day === d ? "bg-ink text-white" : "border border-line bg-white"}`}>{o === 0 ? "Hoy" : o === 1 ? "Mañana" : cap(new Date(d + "T12:00:00").toLocaleDateString("es-AR", { weekday: "long" }))}</button>; })}
          <button className={btnPrimary} onClick={() => go("oficina", { nueva: "1" })}>+ Nueva orden</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {([["Órdenes", String(orders.length)], ["Finalizadas", String(count("finalizada"))], ["En curso", String(count("en curso"))], ["En camino", String(count("en camino"))], ["Sin asignar", String(unassigned.length)]] as const).map(([k, v]) => <div key={k} className={`${card} p-4`}><p className="text-xs font-semibold tracking-wide text-muted uppercase">{k}</p><p className={`tabular mt-1 text-2xl font-extrabold ${k === "Sin asignar" && unassigned.length ? "text-rose-700" : ""}`}>{v}</p></div>)}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <section className={`${card} overflow-x-auto p-4`}>
          <div className="min-w-[760px]">
            <div className="ml-36 grid text-xs text-muted" style={{ gridTemplateColumns: `repeat(${HOURS.length}, 1fr)` }}>{HOURS.map((h) => <span key={h}>{h}:00</span>)}</div>
            {state.techs.map((t) => {
              const mine = orders.filter((o) => o.techId === t.id && o.time);
              return (
                <div key={t.id} className="mt-2 flex items-stretch gap-2">
                  <div className="flex w-34 shrink-0 items-center gap-2"><span className="grid size-8 place-items-center rounded-full text-xs font-bold text-white" style={{ background: t.color }}>{t.initials}</span><span className="text-sm leading-tight font-semibold">{t.name}<span className="block text-xs font-normal text-muted">Zona {t.zone}</span></span></div>
                  <div className="relative h-16 flex-1 rounded-xl bg-bg">
                    {HOURS.map((h, i) => <span key={h} className="absolute top-0 bottom-0 border-l border-line/80" style={{ left: `${(i / HOURS.length) * 100}%` }} />)}
                    {isToday && nowPct > 0 && nowPct < 100 && <span className="absolute top-0 bottom-0 z-10 w-0.5 bg-rose-500" style={{ left: `${nowPct}%` }} aria-label="Hora actual" />}
                    {mine.map((o) => { const [h, m] = o.time!.split(":").map(Number); const left = ((h + m / 60 - 8) / 12) * 100; const w = (o.minutes / 60 / 12) * 100; return (
                      <button key={o.id} onClick={() => onOpen(o.id)} title={`${o.time} · ${client(o.clientId).name} · ${o.status}`} className={`absolute top-1.5 bottom-1.5 overflow-hidden rounded-lg border-l-4 bg-white px-2 text-left text-[11px] leading-tight shadow-sm hover:z-20 hover:shadow-md ${o.status === "finalizada" ? "opacity-60" : ""}`} style={{ left: `${left}%`, width: `calc(${w}% - 4px)`, borderColor: t.color }}>
                        <span className="block truncate font-bold">{TYPE_ICON[o.type]} {client(o.clientId).name}</span><span className="block truncate text-muted">{o.time} · {o.status}{state.pending.includes(o.id) ? " · ⏳" : ""}</span>
                      </button>); })}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted">⏳ = el técnico tiene cambios guardados en su teléfono que todavía no se sincronizaron.</p>
        </section>
        <aside className={`${card} p-4 xl:self-start`}>
          <h2 className="font-bold">Por asignar <span className="font-normal text-muted">· {unassigned.length}</span></h2>
          <ul className="mt-3 space-y-3">{unassigned.map((o) => <Unassigned key={o.id} o={o} onOpen={onOpen} onAssign={(techId, date, time) => dispatch({ type: "assign", id: o.id, techId, date, time })} />)}</ul>
          {!unassigned.length && <p className="mt-2 text-sm text-muted">Todo asignado.</p>}
        </aside>
      </div>
    </>
  );
}

function Unassigned({ o, onOpen, onAssign }: { o: Order; onOpen: (id: string) => void; onAssign: (techId: string, date: string, time: string) => void }) {
  const { state } = useStore();
  const c = state.clients.find((x) => x.id === o.clientId)!;
  const suggested = state.techs.find((t) => t.zone === c.zone) ?? state.techs[0];
  const [tech, setTech] = useState(suggested.id);
  const [time, setTime] = useState(o.type === "Urgencia" ? "12:00" : "17:30");
  return (
    <li className={`rounded-xl border p-3 text-sm ${o.type === "Urgencia" ? "border-rose-300 bg-rose-50/60" : "border-line"}`}>
      <button onClick={() => onOpen(o.id)} className="text-left"><span className="font-bold">{TYPE_ICON[o.type]} {o.type} · #{o.number}</span><span className="block font-medium">{c.name}</span><span className="block text-xs text-muted">{o.problem} · Zona {c.zone} · para el {dShort(o.date)}</span></button>
      <div className="mt-2 flex gap-1.5">
        <select aria-label="Técnico" className={`${inputCls} py-1.5 text-xs`} value={tech} onChange={(e) => setTech(e.target.value)}>{state.techs.map((t) => <option key={t.id} value={t.id}>{t.name}{t.id === suggested.id ? " (misma zona)" : ""}</option>)}</select>
        <input aria-label="Hora" type="time" className={`${inputCls} w-24 py-1.5 text-xs`} value={time} onChange={(e) => setTime(e.target.value)} />
        <button className={`${btnInk} px-2.5 py-1.5 text-xs`} onClick={() => onAssign(tech, o.date, time)}>Asignar</button>
      </div>
    </li>
  );
}

export function Orders({ loc, onOpen }: { loc: Loc; onOpen: (id: string) => void }) {
  const { state } = useStore();
  const [q, setQ] = useState("");
  const st = loc.q.get("estado") ?? "";
  const type = loc.q.get("tipo") ?? "";
  const rows = [...state.orders].sort((a, b) => (b.date + (b.time ?? "")).localeCompare(a.date + (a.time ?? ""))).filter((o) => { const c = state.clients.find((x) => x.id === o.clientId)!; return (!st || o.status === st) && (!type || o.type === type) && (!q || `${c.name} ${o.number} ${c.address}`.toLowerCase().includes(q.toLowerCase())); });
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Órdenes de servicio</h1>
      <p className="mb-5 text-sm text-muted">{state.orders.length} órdenes de los últimos 20 días y la próxima semana. Clientes y direcciones ficticios.</p>
      <div className="mb-4 flex flex-wrap gap-2">
        <input aria-label="Buscar" className={`${inputCls} max-w-xs`} placeholder="Cliente, número o dirección" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Estado" className={`${inputCls} w-auto`} value={st} onChange={(e) => go("oficina/ordenes", { estado: e.target.value, tipo: type })}><option value="">Todos los estados</option>{(["nueva", "asignada", "en camino", "en curso", "finalizada", "reprogramada"] as OStatus[]).map((s) => <option key={s} value={s}>{cap(s)}</option>)}</select>
        <select aria-label="Tipo" className={`${inputCls} w-auto`} value={type} onChange={(e) => go("oficina/ordenes", { estado: st, tipo: e.target.value })}><option value="">Todos los tipos</option>{(["Instalación", "Mantenimiento", "Reparación", "Urgencia"] as OType[]).map((s) => <option key={s}>{s}</option>)}</select>
        <span className="self-center text-sm text-muted">{rows.length} órdenes</span>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">N.º</th><th className="px-2 py-2.5">Fecha</th><th className="px-2 py-2.5">Cliente</th><th className="px-2 py-2.5">Tipo</th><th className="px-2 py-2.5">Técnico</th><th className="px-2 py-2.5">Estado</th><th className="px-4 py-2.5 text-right">Informe</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.slice(0, 80).map((o) => { const c = state.clients.find((x) => x.id === o.clientId)!; return (
            <tr key={o.id} className="cursor-pointer hover:bg-bg" onClick={() => onOpen(o.id)}>
              <td className="tabular px-4 py-2.5 font-semibold">#{o.number}</td>
              <td className="tabular px-2 py-2.5">{dShort(o.date)} {o.time ?? ""}</td>
              <td className="px-2 py-2.5">{c.name}<span className="block text-xs text-muted">{c.address} · {o.problem}</span></td>
              <td className="px-2 py-2.5">{TYPE_ICON[o.type]} {o.type}</td>
              <td className="px-2 py-2.5">{state.techs.find((t) => t.id === o.techId)?.name ?? <span className="text-rose-700">Sin asignar</span>}</td>
              <td className="px-2 py-2.5"><Pill s={o.status} /></td>
              <td className="px-4 py-2.5 text-right">{o.status === "finalizada" ? <a href={`#/informe/${o.id}`} onClick={(e) => e.stopPropagation()} className="font-semibold text-sky hover:underline">PDF</a> : "—"}</td>
            </tr>); })}</tbody>
        </table>
        {rows.length > 80 && <p className="border-t border-line p-3 text-center text-xs text-muted">Se muestran 80 de {rows.length}.</p>}
      </div>
    </>
  );
}

export function OrderDetail({ o }: { o: Order }) {
  const { state } = useStore();
  const c = state.clients.find((x) => x.id === o.clientId)!;
  const eq = c.equipment.find((e) => e.id === o.equipmentId)!;
  const tech = state.techs.find((t) => t.id === o.techId);
  const tot = orderTotals(o, state);
  const history = state.orders.filter((x) => x.equipmentId === o.equipmentId && x.id !== o.id && x.status === "finalizada").slice(-3).reverse();
  const checked = Object.values(o.checklist).filter(Boolean).length;
  return (
    <div className="space-y-5 text-sm">
      <div className="flex flex-wrap items-center gap-2"><Pill s={o.status} /><span className="text-muted">{TYPE_ICON[o.type]} {o.type} · {dShort(o.date)} {o.time ?? ""} · {tech?.name ?? "sin asignar"}</span>{state.pending.includes(o.id) && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">⏳ sin sincronizar</span>}</div>
      <div className="rounded-xl bg-bg p-4"><p className="font-semibold">{c.name}</p><p className="text-muted">{c.address} · Zona {c.zone} · {c.phone}</p><p className="mt-2"><span className="text-muted">Equipo:</span> {eq.kind} {eq.brand} {eq.capacity} · {eq.location} · instalado en {eq.installed}</p><p className="mt-1"><span className="text-muted">Motivo:</span> {o.problem}</p></div>
      <div><h3 className="font-semibold">Checklist ({checked}/{Object.keys(o.checklist).length})</h3><ul className="mt-1.5 grid gap-1 sm:grid-cols-2">{Object.entries(o.checklist).map(([k, v]) => <li key={k} className={v ? "" : "text-muted"}>{v ? "✅" : "⬜"} {k}</li>)}</ul></div>
      {o.diagnosis && <div><h3 className="font-semibold">Diagnóstico y trabajo realizado</h3><p className="mt-1">{o.diagnosis}</p></div>}
      {tot.parts.length > 0 && <div><h3 className="font-semibold">Materiales</h3><ul className="mt-1 divide-y divide-line">{tot.parts.map((p) => <li key={p.partId} className="flex justify-between py-1"><span>{p.qty} {p.part.unit} · {p.part.name}</span><span className="tabular">{money(p.total)}</span></li>)}</ul></div>}
      {o.photos.length > 0 && <div><h3 className="font-semibold">Fotos</h3><div className="mt-1.5 grid grid-cols-3 gap-2">{o.photos.map((p, i) => <img key={i} src={p} alt={`Foto ${i + 1} del trabajo`} className="aspect-square w-full rounded-lg object-cover" />)}</div></div>}
      {o.signature && <div><h3 className="font-semibold">Conformidad del cliente</h3><img src={o.signature} alt={`Firma de ${o.signedBy}`} className="mt-1 h-20 rounded-lg border border-line bg-white" /><p className="text-xs text-muted">{o.signedBy} · {o.finishedAt && `${dShort(o.finishedAt)} ${hm(o.finishedAt)}`}</p></div>}
      {o.status === "finalizada" && <a href={`#/informe/${o.id}`} className={btnPrimary}>Ver informe PDF · {money(tot.total)}</a>}
      <div><h3 className="font-semibold">Historial del equipo</h3>{history.length ? <ul className="mt-1 space-y-1">{history.map((h) => <li key={h.id}>{dShort(h.date)} · {h.type}: <span className="text-muted">{h.diagnosis || h.problem}</span></li>)}</ul> : <p className="text-muted">Sin servicios anteriores registrados.</p>}</div>
      <div><h3 className="font-semibold">Registro</h3><ol className="mt-1 space-y-1 text-xs">{o.log.map((l, i) => <li key={i}><span className="tabular text-muted">{dShort(l.at)} {hm(l.at)}</span> · {l.text}</li>)}</ol></div>
    </div>
  );
}

export function NewOrder({ onDone }: { onDone: (id: string) => void }) {
  const { state, dispatch } = useStore();
  const [f, setF] = useState({ clientId: "", equipmentId: "", otype: "Reparación" as OType, problem: "", date: iso(startOfDay()) });
  const [err, setErr] = useState("");
  const c = state.clients.find((x) => x.id === f.clientId);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!c || !f.equipmentId) return setErr("Elegí el cliente y el equipo.");
    if (f.problem.trim().length < 5) return setErr("Describí el motivo del servicio.");
    dispatch({ type: "create", ...f, problem: f.problem.trim() });
    onDone(`o${state.seq}`);
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4 text-sm">
      <label className="block"><span className="font-semibold">Cliente</span><select className={`${inputCls} mt-1`} value={f.clientId} onChange={(e) => { const cl = state.clients.find((x) => x.id === e.target.value); setF({ ...f, clientId: e.target.value, equipmentId: cl?.equipment[0]?.id ?? "" }); }}><option value="">Elegir…</option>{state.clients.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.address}</option>)}</select></label>
      {c && <label className="block"><span className="font-semibold">Equipo</span><select className={`${inputCls} mt-1`} value={f.equipmentId} onChange={(e) => setF({ ...f, equipmentId: e.target.value })}>{c.equipment.map((x) => <option key={x.id} value={x.id}>{x.kind} {x.brand} {x.capacity} · {x.location}</option>)}</select></label>}
      <fieldset><legend className="font-semibold">Tipo</legend><div className="mt-1 grid grid-cols-2 gap-2">{(["Reparación", "Mantenimiento", "Instalación", "Urgencia"] as OType[]).map((t) => <label key={t} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 ${f.otype === t ? "border-sky bg-ice" : "border-line"}`}><input type="radio" name="t" checked={f.otype === t} onChange={() => setF({ ...f, otype: t })} />{TYPE_ICON[t]} {t}</label>)}</div></fieldset>
      <label className="block"><span className="font-semibold">Motivo</span><textarea rows={3} className={`${inputCls} mt-1`} value={f.problem} onChange={(e) => setF({ ...f, problem: e.target.value })} placeholder="Ej.: el equipo no enfría" /></label>
      <label className="block"><span className="font-semibold">Fecha</span><input type="date" className={`${inputCls} mt-1 w-auto`} value={f.date} min={iso(startOfDay())} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
      {err && <p className="text-red-700" role="alert">{err}</p>}
      <div className="flex gap-2"><button className={btnPrimary}>Crear orden</button><button type="button" className={btnGhost} onClick={() => go("oficina")}>Cancelar</button></div>
      <p className="text-xs text-muted">La orden queda “por asignar” en el tablero de despacho.</p>
    </form>
  );
}

export function OfficeDrawers({ loc }: { loc: Loc }) {
  const { state } = useStore();
  const id = loc.q.get("orden");
  const o = id ? state.orders.find((x) => x.id === id) : undefined;
  const base = loc.path.join("/");
  return (
    <>
      <Drawer open={!!o} onClose={() => go(base)} title={o ? `Orden #${o.number}` : ""}>{o && <OrderDetail o={o} />}</Drawer>
      <Drawer open={loc.q.get("nueva") === "1"} onClose={() => go(base)} title="Nueva orden de servicio"><NewOrder onDone={(nid) => go("oficina", { orden: nid })} /></Drawer>
    </>
  );
}
