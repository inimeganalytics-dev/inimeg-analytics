import { useMemo, useState } from "react";
import { Drawer } from "../components/Drawer";
import { Kpi, PageHeader, Pill } from "../components/ui";
import { addDays, iso, startOfDay, type Member, type Payment, type Tenant } from "../data/seed";
import { checkAccess, dShort, gymMrr, money, status, time, visitsThisWeek, type MStatus } from "../lib/logic";
import { inputCls } from "../lib/router";
import { useStore } from "../lib/store";
import { btnBrand, btnGhost, card, download } from "../lib/styles";

const METHODS: Payment["method"][] = ["Efectivo", "Transferencia", "Mercado Pago", "Débito automático"];

export function Dashboard({ t, toast }: { t: Tenant; toast: (m: string) => void }) {
  const today = startOfDay();
  const ts = iso(today);
  const monthStart = iso(new Date(today.getFullYear(), today.getMonth(), 1));
  const st = t.members.map((m) => ({ m, s: status(m) }));
  const active = st.filter((x) => x.s !== "baja");
  const overdue = st.filter((x) => x.s === "vencida");
  const plan = (m: Member) => t.plans.find((p) => p.id === m.planId);
  const collected = t.payments.filter((p) => p.date >= monthStart).reduce((s, p) => s + p.amount, 0);
  const todayIn = t.checkins.filter((c) => c.at.slice(0, 10) === ts && c.ok).length;
  const soon = st.filter((x) => x.s === "vence pronto").sort((a, b) => a.m.paidUntil.localeCompare(b.m.paidUntil));
  const months = Array.from({ length: 6 }, (_, i) => { const a = new Date(today.getFullYear(), today.getMonth() - 5 + i, 1); const b = new Date(a.getFullYear(), a.getMonth() + 1, 1); const [as, bs] = [iso(a), iso(b)]; return { label: a.toLocaleDateString("es-AR", { month: "short" }).replace(".", ""), alta: t.members.filter((m) => m.since >= as && m.since < bs).length, baja: t.members.filter((m) => m.leftAt && m.leftAt >= as && m.leftAt < bs).length }; });
  const mx = Math.max(...months.flatMap((m) => [m.alta, m.baja]), 1);
  // Ocupación por día y franja (últimos 14 días)
  const hours = [...new Set(t.classes.map((c) => c.time))].sort();
  const occ = (wd: number, h: string) => {
    const cls = t.classes.filter((c) => c.weekday === wd && c.time === h);
    if (!cls.length) return null;
    const past = t.bookings.filter((b) => b.date < ts && b.date >= iso(addDays(today, -14)) && cls.some((c) => c.id === b.classId));
    const sessions = cls.length * 2;
    return Math.min(1, past.length / (cls.reduce((s, c) => s + c.capacity, 0) * (sessions / cls.length)));
  };
  return (
    <>
      <PageHeader title={`Hola, equipo de ${t.name}`} sub={`${t.kind} · ${t.city}. Resumen del día y del mes.`} />
      {t.members.length === 0 && <div className={`${card} mb-4 border-dashed p-5 text-sm`}><strong>Gimnasio recién creado.</strong> Todavía no tiene socios: empezá por <a className="font-semibold text-brand underline" href={`#/g/${t.slug}/socios?nuevo=1`}>cargar el primero</a> o revisá la <a className="font-semibold text-brand underline" href={`#/g/${t.slug}/clases`}>grilla de clases</a>.</div>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Socios activos" value={String(active.length)} hint={`${t.plans.map((p) => `${active.filter((x) => x.m.planId === p.id).length} ${p.name.toLowerCase()}`).slice(0, 2).join(" · ")}`} />
        <Kpi label="Cobrado este mes" value={money(collected)} hint={`cuotas al día: ${money(gymMrr(t))}/mes`} />
        <Kpi label="Cuotas vencidas" value={String(overdue.length)} hint={money(overdue.reduce((s, x) => s + (plan(x.m)?.price ?? 0), 0)) + " por cobrar"} tone={overdue.length ? "bad" : undefined} />
        <Kpi label="Ingresos de hoy" value={String(todayIn)} hint="check-ins en recepción" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={`${card} p-5`}>
          <div className="flex items-center justify-between"><h2 className="font-semibold">Altas y bajas por mes</h2><span className="flex gap-3 text-xs text-muted"><span><span className="mr-1 inline-block size-2.5 rounded-sm bg-brand" />Altas</span><span><span className="mr-1 inline-block size-2.5 rounded-sm bg-stone-300" />Bajas</span></span></div>
          <svg viewBox="0 0 420 170" className="mt-3 w-full" role="img" aria-label="Altas y bajas de socios por mes">
            {months.map((m, i) => { const w = 70; const ha = (m.alta / mx) * 125, hb = (m.baja / mx) * 125; return (
              <g key={i}><title>{`${m.label}: ${m.alta} altas, ${m.baja} bajas`}</title>
                <rect x={i * w + 14} y={140 - ha} width="20" height={ha} rx="3" className="fill-brand" />
                <rect x={i * w + 36} y={140 - hb} width="20" height={hb} rx="3" fill="#D6D3CE" />
                <text x={i * w + 35} y="158" fontSize="11" textAnchor="middle" fill="#66645E">{m.label}</text>
                <text x={i * w + 24} y={136 - ha} fontSize="10" textAnchor="middle" fill="#111">{m.alta}</text>
              </g>); })}
          </svg>
        </section>
        <section className={`${card} p-5`}>
          <h2 className="font-semibold">Ocupación de clases</h2><p className="text-xs text-muted">Reservas sobre cupo, últimas dos semanas</p>
          <div className="mt-3 overflow-x-auto"><table className="w-full text-xs"><thead><tr><th />{["L", "M", "X", "J", "V", "S"].map((d) => <th key={d} className="pb-1 font-semibold text-muted">{d}</th>)}</tr></thead>
            <tbody>{hours.map((h) => <tr key={h}><td className="tabular pr-2 text-muted">{h}</td>{[1, 2, 3, 4, 5, 6].map((wd) => { const v = occ(wd, h); return <td key={wd} className="p-0.5"><div className="grid h-7 place-items-center rounded tabular text-[10px] font-semibold" style={{ background: v === null ? "#F6F6F4" : `color-mix(in srgb, var(--color-brand) ${Math.round(15 + v * 85)}%, white)`, color: v !== null && v > 0.55 ? "#fff" : "#111" }}>{v === null ? "" : `${Math.round(v * 100)}%`}</div></td>; })}</tr>)}</tbody></table></div>
        </section>
      </div>
      <section className={`${card} mt-4 p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Vencen en los próximos 5 días <span className="font-normal text-muted">· {soon.length}</span></h2>{soon.length > 0 && <button className={btnGhost} onClick={() => toast(`Recordatorio enviado a ${soon.length} socios (simulado)`)}>💬 Recordar a todos por WhatsApp</button>}</div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{soon.slice(0, 9).map(({ m }) => <li key={m.id} className="flex items-center justify-between rounded-lg bg-bg px-3 py-2 text-sm"><span>{m.name}<span className="block text-xs text-muted">{plan(m)?.name} · vence {dShort(m.paidUntil)}</span></span><span className="tabular text-xs">{money(plan(m)?.price ?? 0)}</span></li>)}</ul>
        {!soon.length && <p className="mt-2 text-sm text-muted">Nadie vence en los próximos días.</p>}
      </section>
    </>
  );
}

export function Reception({ t, onPay }: { t: Tenant; onPay: (m: Member) => void }) {
  const { dispatch } = useStore();
  const [q, setQ] = useState("");
  const [last, setLast] = useState<{ m: Member; ok: boolean; reason: string; warn?: string } | null>(null);
  const qn = q.trim().toLowerCase().replace(/\./g, "");
  const matches = qn.length < 2 ? [] : t.members.filter((m) => !m.leftAt && (String(m.num) === qn || m.dni.replace(/\./g, "").startsWith(qn) || m.name.toLowerCase().includes(qn))).slice(0, 6);
  const enter = (m: Member) => {
    const r = checkAccess(t, m);
    if (r.warn !== "Reingreso") dispatch({ type: "checkin", tid: t.id, memberId: m.id, ok: r.ok, reason: r.ok ? undefined : r.reason });
    setLast({ m, ...r }); setQ("");
  };
  const ts = iso(startOfDay());
  const todayLog = t.checkins.filter((c) => c.at.slice(0, 10) === ts);
  const nameOf = (id: string) => t.members.find((m) => m.id === id)?.name ?? "";
  return (
    <>
      <PageHeader title="Recepción" sub="Control de acceso: buscá por número de socio, DNI o nombre. En producción se usa el código del carnet en la app o un molinete." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <form onSubmit={(e) => { e.preventDefault(); if (matches[0]) enter(matches[0]); }} className={`${card} p-5`}>
            <label htmlFor="q" className="text-sm font-semibold">Socio</label>
            <input id="q" autoFocus className={`${inputCls} mt-1 py-3 text-lg`} placeholder="Ej.: 1012, 34.567.890 o Sofía" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
            {matches.length > 0 && <ul className="mt-2 divide-y divide-line rounded-xl border border-line">{matches.map((m) => <li key={m.id}><button type="button" onClick={() => enter(m)} className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm hover:bg-bg"><span><span className="font-semibold">{m.name}</span><span className="block text-xs text-muted">N.º {m.num} · DNI {m.dni}</span></span><Pill s={status(m)} /></button></li>)}</ul>}
            {qn.length >= 2 && !matches.length && <p className="mt-2 text-sm text-muted">Sin coincidencias.</p>}
            {!q && <p className="mt-2 text-xs text-muted">Probá con {t.members.filter((m) => status(m) === "vencida").slice(0, 1).map((m) => <button key={m.id} type="button" className="font-semibold underline" onClick={() => setQ(String(m.num))}>{m.num} (cuota vencida)</button>)}{t.members.some((m) => status(m) === "vencida") && " o "}{t.members.filter((m) => status(m) === "al día").slice(0, 1).map((m) => <button key={m.id} type="button" className="font-semibold underline" onClick={() => setQ(String(m.num))}>{m.num} (al día)</button>)}</p>}
          </form>
          {last && (
            <div key={`${last.m.id}${t.checkins.length}`} className={`pop mt-4 rounded-2xl p-6 text-white ${last.ok ? (last.warn ? "bg-amber-600" : "bg-emerald-600") : "bg-red-600"}`} role="status">
              <p className="text-sm font-semibold tracking-wider uppercase opacity-90">{last.ok ? "Acceso permitido" : "Acceso denegado"}</p>
              <p className="mt-1 font-display text-3xl font-bold">{last.m.name}</p>
              <p className="mt-1 opacity-90">{last.reason}</p>
              <p className="mt-3 text-sm opacity-80">{t.plans.find((p) => p.id === last.m.planId)?.name} · paga hasta el {dShort(last.m.paidUntil)} · {visitsThisWeek(t, last.m.id)} {visitsThisWeek(t, last.m.id) === 1 ? "visita" : "visitas"} esta semana</p>
              {!last.ok && status(last.m) === "vencida" && <button onClick={() => { onPay(last.m); setLast(null); }} className="mt-4 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-red-700">Cobrar cuota ahora</button>}
            </div>
          )}
        </div>
        <aside className={`${card} p-5 lg:self-start`}>
          <h2 className="font-semibold">Ingresos de hoy <span className="font-normal text-muted">· {todayLog.filter((c) => c.ok).length}</span></h2>
          <ul className="mt-3 max-h-[460px] space-y-1.5 overflow-y-auto text-sm">{todayLog.map((c) => <li key={c.id} className="flex items-center gap-2"><span className={`size-2 rounded-full ${c.ok ? "bg-emerald-500" : "bg-red-500"}`} aria-label={c.ok ? "Permitido" : "Denegado"} /><span className="tabular w-11 text-muted">{time(c.at)}</span><span className="truncate">{nameOf(c.memberId)}</span>{!c.ok && <span className="ml-auto shrink-0 text-xs text-red-700">{c.reason?.split(" desde")[0]}</span>}</li>)}</ul>
          {!todayLog.length && <p className="mt-2 text-sm text-muted">Todavía no ingresó nadie hoy.</p>}
        </aside>
      </div>
    </>
  );
}

export function Members({ t, openId, isNew, onOpen, onClose, onPay }: { t: Tenant; openId?: string; isNew: boolean; onOpen: (id: string) => void; onClose: () => void; onPay: (m: Member) => void }) {
  const [q, setQ] = useState("");
  const [st, setSt] = useState<MStatus | "">("");
  const [plan, setPlan] = useState("");
  const rows = useMemo(() => t.members.map((m) => ({ m, s: status(m) })).filter(({ m, s }) => (st ? s === st : s !== "baja") && (!plan || m.planId === plan) && (!q || `${m.name} ${m.num} ${m.dni}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.m.num - a.m.num), [t, q, st, plan]);
  const lastVisit = (id: string) => t.checkins.find((c) => c.memberId === id && c.ok)?.at;
  const open = t.members.find((m) => m.id === openId);
  return (
    <>
      <PageHeader title="Socios" sub={`${t.members.filter((m) => !m.leftAt).length} activos. Nombres y DNI ficticios.`} actions={<a className={btnBrand} href={`#/g/${t.slug}/socios?nuevo=1`}>+ Nuevo socio</a>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <input aria-label="Buscar socio" className={`${inputCls} max-w-xs`} placeholder="Nombre, número o DNI" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Estado" className={`${inputCls} w-auto`} value={st} onChange={(e) => setSt(e.target.value as MStatus | "")}><option value="">Activos (todos los estados)</option><option value="al día">Al día</option><option value="vence pronto">Vence pronto</option><option value="vencida">Cuota vencida</option><option value="baja">Bajas</option></select>
        <select aria-label="Plan" className={`${inputCls} w-auto`} value={plan} onChange={(e) => setPlan(e.target.value)}><option value="">Todos los planes</option>{t.plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <span className="self-center text-sm text-muted">{rows.length} socios</span>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">N.º</th><th className="px-2 py-2.5">Socio</th><th className="px-2 py-2.5">Plan</th><th className="px-2 py-2.5">Paga hasta</th><th className="px-2 py-2.5">Estado</th><th className="px-4 py-2.5">Última visita</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.slice(0, 80).map(({ m, s }) => { const lv = lastVisit(m.id); return (
            <tr key={m.id} className="cursor-pointer hover:bg-bg" onClick={() => onOpen(m.id)}>
              <td className="tabular px-4 py-2.5 text-muted">{m.num}</td>
              <td className="px-2 py-2.5"><button className="font-semibold hover:underline" onClick={(e) => { e.stopPropagation(); onOpen(m.id); }}>{m.name}</button><span className="block text-xs text-muted">DNI {m.dni}</span></td>
              <td className="px-2 py-2.5">{t.plans.find((p) => p.id === m.planId)?.name}</td>
              <td className="tabular px-2 py-2.5">{dShort(m.paidUntil)}</td>
              <td className="px-2 py-2.5"><Pill s={s} /></td>
              <td className="px-4 py-2.5 text-muted">{lv ? dShort(lv) : "—"}</td>
            </tr>); })}</tbody>
        </table>
        {rows.length > 80 && <p className="border-t border-line p-3 text-center text-xs text-muted">Se muestran 80 de {rows.length}. Usá la búsqueda para encontrar al resto.</p>}
        {!rows.length && <p className="p-6 text-center text-sm text-muted">No hay socios con esos filtros.</p>}
      </div>
      <Drawer open={!!open} onClose={onClose} title={open?.name ?? ""}>{open && <MemberDetail t={t} m={open} onPay={onPay} />}</Drawer>
      <Drawer open={isNew} onClose={onClose} title="Nuevo socio"><NewMember t={t} onDone={(id) => onOpen(id)} /></Drawer>
    </>
  );
}

function MemberDetail({ t, m, onPay }: { t: Tenant; m: Member; onPay: (m: Member) => void }) {
  const p = t.plans.find((x) => x.id === m.planId);
  const pays = t.payments.filter((x) => x.memberId === m.id).slice(-6).reverse();
  const visits = t.checkins.filter((c) => c.memberId === m.id).slice(0, 6);
  const next = t.bookings.filter((b) => b.memberId === m.id && b.date >= iso(startOfDay())).slice(0, 4);
  return (
    <div className="space-y-5 text-sm">
      <div className="flex flex-wrap items-center gap-2"><Pill s={status(m)} /><span className="text-muted">N.º {m.num} · DNI {m.dni} · {m.phone}</span></div>
      <dl className="grid grid-cols-2 gap-3 rounded-xl bg-bg p-4">
        <div><dt className="text-xs text-muted">Plan</dt><dd className="font-semibold">{p?.name}</dd></div>
        <div><dt className="text-xs text-muted">Cuota</dt><dd className="font-semibold">{money(p?.price ?? 0)}</dd></div>
        <div><dt className="text-xs text-muted">Paga hasta</dt><dd className="font-semibold">{dShort(m.paidUntil)}</dd></div>
        <div><dt className="text-xs text-muted">Socio desde</dt><dd className="font-semibold">{dShort(m.since)} {m.since.slice(0, 4)}</dd></div>
        <div><dt className="text-xs text-muted">Visitas esta semana</dt><dd className="font-semibold">{visitsThisWeek(t, m.id)}{p?.perWeek ? ` de ${p.perWeek}` : ""}</dd></div>
        {m.leftAt && <div><dt className="text-xs text-muted">Baja</dt><dd className="font-semibold">{dShort(m.leftAt)}</dd></div>}
      </dl>
      <button className={btnBrand} onClick={() => onPay(m)}>Registrar pago</button>
      <div><h3 className="font-semibold">Próximas clases reservadas</h3><ul className="mt-1.5 space-y-1">{next.map((b) => { const c = t.classes.find((x) => x.id === b.classId); return <li key={b.id}>{c?.name} · {dShort(b.date)} {c?.time}</li>; })}</ul>{!next.length && <p className="text-muted">Ninguna.</p>}</div>
      <div><h3 className="font-semibold">Últimos ingresos</h3><ul className="mt-1.5 space-y-1">{visits.map((c) => <li key={c.id} className={c.ok ? "" : "text-red-700"}>{dShort(c.at)} {time(c.at)}{c.ok ? "" : ` · denegado: ${c.reason}`}</li>)}</ul>{!visits.length && <p className="text-muted">Sin registros.</p>}</div>
      <div><h3 className="font-semibold">Pagos</h3><ul className="mt-1.5 divide-y divide-line">{pays.map((x) => <li key={x.id} className="flex justify-between py-1.5"><span>{dShort(x.date)} · {x.method}{x.months > 1 ? ` · ${x.months} meses` : ""}</span><span className="tabular">{money(x.amount)}</span></li>)}</ul></div>
    </div>
  );
}

function NewMember({ t, onDone }: { t: Tenant; onDone: (id: string) => void }) {
  const { dispatch } = useStore();
  const [f, setF] = useState({ name: "", dni: "", phone: "", planId: t.plans[0].id, method: "Efectivo" as Payment["method"] });
  const [err, setErr] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().split(/\s+/).length < 2) er.name = "Ingresá nombre y apellido";
    const dni = f.dni.replace(/\D/g, "");
    if (dni.length < 7 || dni.length > 8) er.dni = "DNI de 7 u 8 dígitos";
    else if (t.members.some((m) => m.dni.replace(/\./g, "") === dni)) er.dni = "Ya hay un socio con ese DNI";
    if (f.phone.replace(/\D/g, "").length < 8) er.phone = "Teléfono incompleto";
    setErr(er);
    if (Object.keys(er).length) return;
    dispatch({ type: "member", tid: t.id, member: { name: f.name.trim(), dni: dni.replace(/\B(?=(\d{3})+(?!\d))/g, "."), phone: f.phone.trim(), planId: f.planId }, method: f.method });
    onDone(`mx${t.seq}`);
  };
  const fld = (k: "name" | "dni" | "phone", label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => <label className="block text-sm"><span className="font-semibold">{label}</span><input className={`${inputCls} mt-1 ${err[k] ? "border-red-400" : ""}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={!!err[k]} {...extra} />{err[k] && <span className="mt-1 block text-xs text-red-700">{err[k]}</span>}</label>;
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {fld("name", "Nombre y apellido", { autoComplete: "name" })}
      <div className="grid gap-4 sm:grid-cols-2">{fld("dni", "DNI", { inputMode: "numeric" })}{fld("phone", "Teléfono", { type: "tel" })}</div>
      <fieldset className="text-sm"><legend className="font-semibold">Plan</legend><div className="mt-1 grid gap-2">{t.plans.map((p) => <label key={p.id} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 ${f.planId === p.id ? "border-brand" : "border-line"}`}><input type="radio" name="plan" checked={f.planId === p.id} onChange={() => setF({ ...f, planId: p.id })} />{p.name}<span className="tabular ml-auto">{money(p.price)}</span></label>)}</div></fieldset>
      <label className="block text-sm"><span className="font-semibold">Primer pago</span><select className={`${inputCls} mt-1`} value={f.method} onChange={(e) => setF({ ...f, method: e.target.value as Payment["method"] })}>{METHODS.map((x) => <option key={x}>{x}</option>)}</select></label>
      <button className={`${btnBrand} w-full`}>Dar de alta y cobrar {money(t.plans.find((p) => p.id === f.planId)?.price ?? 0)}</button>
    </form>
  );
}

export function PayForm({ t, m, onDone }: { t: Tenant; m: Member; onDone: (msg: string) => void }) {
  const { dispatch } = useStore();
  const [months, setMonths] = useState(1);
  const [method, setMethod] = useState<Payment["method"]>("Efectivo");
  const p = t.plans.find((x) => x.id === m.planId)!;
  return (
    <form onSubmit={(e) => { e.preventDefault(); dispatch({ type: "pay", tid: t.id, memberId: m.id, months, method }); onDone(`Pago de ${m.name} registrado`); }} className="space-y-4 text-sm">
      <p>{m.name} · {p.name} · paga hasta el <strong>{dShort(m.paidUntil)}</strong> <Pill s={status(m)} /></p>
      <fieldset><legend className="font-semibold">Meses</legend><div className="mt-1 flex gap-2">{[1, 3, 6].map((n) => <button type="button" key={n} onClick={() => setMonths(n)} aria-pressed={months === n} className={`rounded-lg border px-3 py-2 font-semibold ${months === n ? "border-brand bg-brand text-white" : "border-line"}`}>{n}</button>)}</div></fieldset>
      <label className="block"><span className="font-semibold">Medio de pago</span><select className={`${inputCls} mt-1`} value={method} onChange={(e) => setMethod(e.target.value as Payment["method"])}>{METHODS.map((x) => <option key={x}>{x}</option>)}</select></label>
      <p className="rounded-lg bg-bg p-3">Total <strong className="tabular">{money(p.price * months)}</strong>. Queda pago hasta el {dShort(addMonthsSafe(m.paidUntil, months))}.</p>
      <button className={`${btnBrand} w-full`}>Registrar pago</button>
    </form>
  );
}
function addMonthsSafe(paidUntil: string, months: number) {
  const base = paidUntil < iso(startOfDay()) ? startOfDay() : new Date(paidUntil + "T12:00:00");
  const d = new Date(base); d.setMonth(d.getMonth() + months); return iso(d);
}

export function Payments({ t }: { t: Tenant }) {
  const today = startOfDay();
  const [offset, setOffset] = useState(0);
  const a = new Date(today.getFullYear(), today.getMonth() - offset, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1);
  const rows = t.payments.filter((p) => p.date >= iso(a) && p.date < iso(b)).sort((x, y) => y.date.localeCompare(x.date));
  const total = rows.reduce((s, p) => s + p.amount, 0);
  const byMethod = METHODS.map((m) => ({ m, v: rows.filter((p) => p.method === m).reduce((s, p) => s + p.amount, 0) }));
  const name = (id: string) => t.members.find((m) => m.id === id)?.name ?? "";
  const label = a.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
  const days = Array.from({ length: new Date(b.getTime() - 1).getDate() }, (_, i) => { const d = iso(new Date(a.getFullYear(), a.getMonth(), i + 1)); return { d, v: rows.filter((p) => p.date === d).reduce((s, p) => s + p.amount, 0) }; });
  const mx = Math.max(...days.map((x) => x.v), 1);
  return (
    <>
      <PageHeader title="Pagos" sub="Cobros registrados en recepción o recibidos por débito automático y Mercado Pago (simulados)." actions={<>
        <select aria-label="Mes" className={`${inputCls} w-auto`} value={offset} onChange={(e) => setOffset(Number(e.target.value))}>{[0, 1, 2, 3].map((o) => <option key={o} value={o}>{new Date(today.getFullYear(), today.getMonth() - o, 1).toLocaleDateString("es-AR", { month: "long", year: "numeric" })}</option>)}</select>
        <button className={btnGhost} onClick={() => download(`pagos_${t.slug}_${iso(a).slice(0, 7)}.csv`, ["fecha;socio;medio;meses;importe", ...rows.map((p) => `${p.date};${name(p.memberId)};${p.method};${p.months};${p.amount}`)].join("\n"))}>⬇ Exportar CSV</button>
      </>} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className={`${card} p-5`}>
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Total {label}</p><p className="tabular font-display text-3xl font-bold">{money(total)}</p><p className="text-xs text-muted">{rows.length} pagos</p>
          <svg viewBox="0 0 620 110" className="mt-4 w-full" role="img" aria-label="Cobros por día">{days.map((x, i) => { const w = 620 / days.length; const h = (x.v / mx) * 90; return <g key={x.d}><title>{`${dShort(x.d)}: ${money(x.v)}`}</title><rect x={i * w + 2} y={95 - h} width={w - 4} height={h} rx="2" className="fill-brand" />{(i + 1) % 5 === 0 && <text x={i * w + w / 2} y="108" fontSize="9" textAnchor="middle" fill="#66645E">{i + 1}</text>}</g>; })}</svg>
        </section>
        <section className={`${card} p-5`}><h2 className="font-semibold">Por medio de pago</h2><ul className="mt-3 space-y-3 text-sm">{byMethod.map(({ m, v }) => <li key={m}><div className="flex justify-between"><span>{m}</span><span className="tabular text-muted">{money(v)}</span></div><div className="mt-1 h-2 rounded-full bg-bg"><div className="h-2 rounded-full bg-brand" style={{ width: `${total ? (v / total) * 100 : 0}%` }} /></div></li>)}</ul></section>
      </div>
      <div className={`${card} mt-4 overflow-x-auto`}>
        <table className="w-full min-w-[560px] text-sm"><thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">Fecha</th><th className="px-2 py-2.5">Socio</th><th className="px-2 py-2.5">Medio</th><th className="px-4 py-2.5 text-right">Importe</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.slice(0, 60).map((p) => <tr key={p.id}><td className="tabular px-4 py-2">{dShort(p.date)}</td><td className="px-2 py-2">{name(p.memberId)}{p.months > 1 && <span className="text-xs text-muted"> · {p.months} meses</span>}</td><td className="px-2 py-2 text-muted">{p.method}</td><td className="tabular px-4 py-2 text-right">{money(p.amount)}</td></tr>)}</tbody></table>
        {!rows.length && <p className="p-6 text-center text-sm text-muted">Sin pagos en este mes.</p>}
      </div>
    </>
  );
}

