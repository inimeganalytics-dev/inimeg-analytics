import { useState } from "react";
import { Drawer } from "../components/Drawer";
import { PageHeader, Pass, Pill } from "../components/ui";
import { addDays, iso, SAAS_LIMIT, SAAS_PRICE, startOfDay, weekday, type ClassDef, type SaasPlan, type Tenant } from "../data/seed";
import { cap, dShort, money, status, usd, weekStart } from "../lib/logic";
import { inputCls } from "../lib/router";
import { useStore } from "../lib/store";
import { btnGhost, card } from "../lib/styles";

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export function Classes({ t }: { t: Tenant }) {
  const [wk, setWk] = useState(0);
  const [open, setOpen] = useState<{ c: ClassDef; date: string } | null>(null);
  const ws = addDays(weekStart(), wk * 7);
  const ts = iso(startOfDay());
  return (
    <>
      <PageHeader title="Clases" sub="Grilla semanal con cupo. Los socios reservan desde la app; la recepción ve quién viene y toma asistencia." actions={<div className="flex gap-1"><button className={btnGhost} onClick={() => setWk(0)} aria-pressed={wk === 0}>Esta semana</button><button className={btnGhost} onClick={() => setWk(-1)} aria-pressed={wk === -1}>Anterior</button></div>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const day = addDays(ws, i); const ds = iso(day);
          const cls = t.classes.filter((c) => c.weekday === i + 1).sort((a, b) => a.time.localeCompare(b.time));
          return (
            <section key={ds} className={`rounded-2xl p-2 ${ds === ts ? "bg-brand/10 ring-1 ring-brand/30" : "bg-white/60"}`}>
              <h2 className="px-1.5 pt-1 pb-2 text-sm font-semibold">{DAYS[i]} <span className="font-normal text-muted">{day.getDate()}</span></h2>
              <ul className="space-y-2">{cls.map((c) => {
                const n = t.bookings.filter((b) => b.classId === c.id && b.date === ds).length;
                const pct = n / c.capacity;
                return (
                  <li key={c.id}><button onClick={() => setOpen({ c, date: ds })} className={`w-full rounded-xl border border-line bg-white p-2.5 text-left text-sm shadow-sm transition hover:border-brand ${ds < ts ? "opacity-70" : ""}`}>
                    <span className="flex justify-between"><span className="tabular font-semibold">{c.time}</span>{n >= c.capacity && <span className="rounded bg-ink px-1 text-[10px] font-semibold text-white">COMPLETA</span>}</span>
                    <span className="block font-medium">{c.name}</span><span className="block text-xs text-muted">{c.coach} · {c.minutes} min</span>
                    <span className="mt-2 block h-1.5 rounded-full bg-bg"><span className="block h-1.5 rounded-full bg-brand" style={{ width: `${Math.min(100, pct * 100)}%` }} /></span>
                    <span className="tabular mt-1 block text-xs text-muted">{n}/{c.capacity} reservas</span>
                  </button></li>
                );
              })}</ul>
            </section>
          );
        })}
      </div>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? `${open.c.name} · ${cap(new Date(open.date + "T12:00:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "short" }))} ${open.c.time}` : ""}>{open && <Roster t={t} c={open.c} date={open.date} />}</Drawer>
    </>
  );
}

function Roster({ t, c, date }: { t: Tenant; c: ClassDef; date: string }) {
  const { dispatch } = useStore();
  const [q, setQ] = useState("");
  const list = t.bookings.filter((b) => b.classId === c.id && b.date === date);
  const ts = iso(startOfDay());
  const canAttend = date <= ts;
  const cand = q.length < 2 ? [] : t.members.filter((m) => !m.leftAt && m.name.toLowerCase().includes(q.toLowerCase()) && !list.some((b) => b.memberId === m.id)).slice(0, 5);
  const full = list.length >= c.capacity;
  return (
    <div className="space-y-4 text-sm">
      <p className="text-muted">{c.coach} · {c.minutes} min · <strong className="text-ink">{list.length}/{c.capacity}</strong> lugares ocupados{canAttend && ` · ${list.filter((b) => b.attended).length} presentes`}</p>
      {date >= ts && (
        <div><label className="font-semibold" htmlFor="addm">Anotar socio</label><input id="addm" className={`${inputCls} mt-1`} placeholder={full ? "Clase completa" : "Buscar por nombre"} value={q} onChange={(e) => setQ(e.target.value)} disabled={full} />
          {cand.length > 0 && <ul className="mt-1 divide-y divide-line rounded-xl border border-line">{cand.map((m) => <li key={m.id}><button className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-bg" onClick={() => { dispatch({ type: "book", tid: t.id, classId: c.id, date, memberId: m.id }); setQ(""); }}>{m.name}<Pill s={status(m)} /></button></li>)}</ul>}
        </div>
      )}
      <ul className="divide-y divide-line">{list.map((b) => { const m = t.members.find((x) => x.id === b.memberId); if (!m) return null; return (
        <li key={b.id} className="flex items-center gap-3 py-2">
          {canAttend ? <input type="checkbox" checked={!!b.attended} onChange={() => dispatch({ type: "attend", tid: t.id, bookingId: b.id })} className="size-4 accent-[var(--color-brand)]" aria-label={`Presente: ${m.name}`} /> : <span className="size-4" />}
          <span className="flex-1">{m.name}<span className="block text-xs text-muted">N.º {m.num}</span></span>
          {status(m) === "vencida" && <Pill s="vencida" />}
          {date >= ts && <button className="text-xs font-semibold text-red-700 hover:underline" onClick={() => dispatch({ type: "unbook", tid: t.id, bookingId: b.id })}>Quitar</button>}
        </li>); })}</ul>
      {!list.length && <p className="text-muted">Sin reservas.</p>}
    </div>
  );
}

export function MemberApp({ t }: { t: Tenant }) {
  const { dispatch } = useStore();
  const actives = t.members.filter((m) => !m.leftAt);
  const [mid, setMid] = useState(actives.find((m) => status(m) === "al día")?.id ?? actives[0]?.id ?? "");
  const [tab, setTab] = useState<"inicio" | "reservar" | "carnet">("inicio");
  const m = t.members.find((x) => x.id === mid);
  const today = startOfDay(); const ts = iso(today);
  if (!m) return <><PageHeader title="App del socio" /><p className="text-sm text-muted">Este gimnasio todavía no tiene socios.</p></>;
  const s = status(m);
  const mine = t.bookings.filter((b) => b.memberId === m.id && b.date >= ts).sort((a, b) => a.date.localeCompare(b.date));
  const plan = t.plans.find((p) => p.id === m.planId)!;
  const upcoming = [0, 1, 2].flatMap((o) => { const d = addDays(today, o); return t.classes.filter((c) => c.weekday === weekday(d) && (o > 0 || Number(c.time.slice(0, 2)) > new Date().getHours())).sort((a, b) => a.time.localeCompare(b.time)).map((c) => ({ c, date: iso(d) })); });
  const blocked = s === "vencida";
  return (
    <>
      <PageHeader title="App del socio" sub="Lo que ve cada socio en su teléfono, con la marca del gimnasio. Elegí un socio para ver su app." actions={<select aria-label="Socio" className={`${inputCls} w-auto`} value={mid} onChange={(e) => setMid(e.target.value)}>{actives.slice(0, 60).map((x) => <option key={x.id} value={x.id}>{x.name} · {status(x)}</option>)}</select>} />
      <div className="flex justify-center">
        <div className="w-full max-w-[380px] rounded-[44px] border-[10px] border-ink bg-ink shadow-2xl">
          <div className="flex h-[700px] flex-col overflow-hidden rounded-[34px] bg-bg">
            <div className="px-5 pt-6 pb-5 text-white" style={{ background: t.color }}>
              <p className="text-xs font-semibold tracking-widest uppercase opacity-80">{t.name}</p>
              <p className="mt-1 font-display text-2xl font-bold">Hola, {m.name.split(" ")[0]}</p>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {tab === "inicio" && <>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><p className="text-xs text-muted">Tu cuota · {plan.name}</p><Pill s={s} /></div><p className="mt-1 text-lg font-semibold">{blocked ? `Venció el ${dShort(m.paidUntil)}` : `Paga hasta el ${dShort(m.paidUntil)}`}</p>{blocked && <button className="mt-2 w-full rounded-xl bg-ink py-2.5 text-sm font-semibold text-white" onClick={() => dispatch({ type: "pay", tid: t.id, memberId: m.id, months: 1, method: "Mercado Pago" })}>Pagar {money(plan.price)} con Mercado Pago (simulado)</button>}</div>
                <div className="rounded-2xl bg-white p-4 shadow-sm"><p className="text-xs text-muted">Tus próximas clases</p><ul className="mt-2 space-y-2">{mine.slice(0, 4).map((b) => { const c = t.classes.find((x) => x.id === b.classId)!; return <li key={b.id} className="flex items-center justify-between text-sm"><span><span className="font-semibold">{c.name}</span><span className="block text-xs text-muted">{cap(new Date(b.date + "T12:00:00").toLocaleDateString("es-AR", { weekday: "short", day: "numeric" }))} · {c.time}</span></span><button className="text-xs font-semibold text-red-700" onClick={() => dispatch({ type: "unbook", tid: t.id, bookingId: b.id })}>Cancelar</button></li>; })}</ul>{!mine.length && <p className="mt-1 text-sm text-muted">No tenés reservas.</p>}</div>
              </>}
              {tab === "reservar" && <>
                {blocked && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">Regularizá tu cuota para reservar clases.</p>}
                {upcoming.map(({ c, date }) => { const n = t.bookings.filter((b) => b.classId === c.id && b.date === date).length; const mineB = t.bookings.find((b) => b.classId === c.id && b.date === date && b.memberId === m.id); const full = n >= c.capacity; return (
                  <div key={c.id + date} className="flex items-center justify-between rounded-2xl bg-white p-3 shadow-sm"><div className="text-sm"><p className="font-semibold">{c.name} · <span className="tabular">{c.time}</span></p><p className="text-xs text-muted">{date === ts ? "Hoy" : cap(new Date(date + "T12:00:00").toLocaleDateString("es-AR", { weekday: "long" }))} · {c.coach} · {full ? "sin lugares" : `${c.capacity - n} lugares`}</p></div>
                    {mineB ? <button onClick={() => dispatch({ type: "unbook", tid: t.id, bookingId: mineB.id })} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">Anotado ✓</button>
                      : <button disabled={full || blocked} onClick={() => dispatch({ type: "book", tid: t.id, classId: c.id, date, memberId: m.id })} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40" style={{ background: t.color }}>Reservar</button>}
                  </div>); })}
              </>}
              {tab === "carnet" && <div className="flex flex-col items-center rounded-2xl bg-white p-6 text-center shadow-sm"><Pass value={m.num} size={190} /><p className="mt-4 font-display text-xl font-bold">{m.name}</p><p className="text-sm text-muted">Socio N.º {m.num}</p><div className="mt-3"><Pill s={s} /></div><p className="mt-4 text-xs text-muted">Mostralo en recepción. Código ilustrativo para la demo.</p></div>}
            </div>
            <nav className="grid grid-cols-3 border-t border-line bg-white text-xs font-semibold" aria-label="App del socio">{([["inicio", "Inicio"], ["reservar", "Reservar"], ["carnet", "Carnet"]] as const).map(([k, l]) => <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`py-3.5 ${tab === k ? "" : "text-muted"}`} style={tab === k ? { color: t.color } : undefined}>{l}</button>)}</nav>
          </div>
        </div>
      </div>
    </>
  );
}

const SWATCHES = ["#2563EB", "#E4572E", "#7C9A6B", "#8B5CF6", "#DB2777", "#0F766E", "#B45309", "#111111"];
export function Settings({ t, toast }: { t: Tenant; toast: (m: string) => void }) {
  const { dispatch } = useStore();
  const upd = (patch: Partial<Pick<Tenant, "name" | "color" | "saasPlan" | "plans">>) => dispatch({ type: "tenant", tid: t.id, patch });
  return (
    <>
      <PageHeader title="Ajustes del gimnasio" sub="Cada gimnasio personaliza su marca y sus planes sin afectar a los demás. Probá cambiar el color: se aplica a todo el panel y a la app del socio." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={`${card} space-y-4 p-5`}>
          <h2 className="font-semibold">Marca</h2>
          <label className="block text-sm"><span className="font-semibold">Nombre</span><input className={`${inputCls} mt-1`} value={t.name} onChange={(e) => upd({ name: e.target.value || t.name })} /></label>
          <fieldset className="text-sm"><legend className="font-semibold">Color</legend><div className="mt-1 flex flex-wrap items-center gap-2">{SWATCHES.map((c) => <button key={c} onClick={() => upd({ color: c })} aria-label={`Color ${c}`} aria-pressed={t.color === c} className={`size-8 rounded-full ring-offset-2 ${t.color.toLowerCase() === c.toLowerCase() ? "ring-2 ring-ink" : ""}`} style={{ background: c }} />)}<input type="color" aria-label="Color personalizado" value={t.color} onChange={(e) => upd({ color: e.target.value })} className="h-8 w-12 cursor-pointer rounded border border-line" /></div></fieldset>
          <p className="text-xs text-muted">En producción: logo, subdominio propio y dominio personalizado.</p>
        </section>
        <section className={`${card} p-5`}>
          <h2 className="font-semibold">Planes y precios</h2>
          <ul className="mt-3 space-y-3">{t.plans.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-2 text-sm"><span className="min-w-40 flex-1 font-medium">{p.name}<span className="block text-xs text-muted">{p.perWeek ? `${p.perWeek} visitas por semana` : "Sin límite de visitas"} · {t.members.filter((m) => m.planId === p.id && !m.leftAt).length} socios</span></span>
              <input type="number" min={0} step={500} aria-label={`Precio de ${p.name}`} className={`${inputCls} w-32`} defaultValue={p.price} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== p.price) { upd({ plans: t.plans.map((x) => (x.id === p.id ? { ...x, price: v } : x)) }); toast(`Nuevo precio de ${p.name}: ${money(v)}`); } }} /></li>
          ))}</ul>
          <p className="mt-3 text-xs text-muted">El nuevo precio se aplica en el próximo cobro de cada socio.</p>
        </section>
        <section className={`${card} p-5 lg:col-span-2`}>
          <h2 className="font-semibold">Tu plan de Pulso</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">{(Object.keys(SAAS_PRICE) as SaasPlan[]).map((p) => (
            <button key={p} onClick={() => { upd({ saasPlan: p }); toast(`Plan cambiado a ${p}`); }} aria-pressed={t.saasPlan === p} className={`rounded-xl border p-4 text-left text-sm transition ${t.saasPlan === p ? "border-brand ring-2 ring-brand/25" : "border-line hover:border-stone-400"}`}>
              <span className="flex justify-between font-semibold"><span>{p}</span><span className="tabular">{usd(SAAS_PRICE[p])}/mes</span></span>
              <span className="mt-1 block text-muted">{SAAS_LIMIT[p]}</span>{t.saasPlan === p && <span className="mt-2 inline-block text-xs font-semibold text-brand">Plan actual</span>}
            </button>
          ))}</div>
          <p className="mt-3 text-xs text-muted">El cambio se refleja al instante en la consola de Pulso.</p>
        </section>
      </div>
      <p className="mt-4 text-xs text-muted">Los cambios se guardan automáticamente.</p>
    </>
  );
}
