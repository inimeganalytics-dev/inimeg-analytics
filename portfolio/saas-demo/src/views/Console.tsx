import { useState } from "react";
import { Drawer } from "../components/Drawer";
import { Kpi, PageHeader } from "../components/ui";
import { iso, SAAS_LIMIT, SAAS_PRICE, startOfDay, TEMPLATES, type SaasPlan } from "../data/seed";
import { dShort, status, usd } from "../lib/logic";
import { go, inputCls } from "../lib/router";
import { useStore } from "../lib/store";
import { btnGhost, btnInk, card } from "../lib/styles";

export function Home() {
  const { state } = useStore();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <p className="text-sm font-semibold tracking-widest text-muted uppercase">Pulso · software para gimnasios</p>
      <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight font-bold tracking-tight sm:text-6xl">Una plataforma. Cada gimnasio con su marca, sus socios y sus datos.</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">Pulso es un SaaS multi-tenant: el mismo sistema sirve a muchos gimnasios, cada uno aislado y personalizado. Entrá como dueño de uno de los gimnasios de ejemplo o como el equipo de Pulso.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {state.tenants.map((t) => {
          const active = t.members.filter((m) => status(m) !== "baja").length;
          return (
            <a key={t.id} href={`#/g/${t.slug}`} className={`${card} group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg`}>
              <div className="flex h-24 items-end p-4" style={{ background: t.color }}><span className="font-display text-2xl font-bold text-white">{t.name}</span></div>
              <div className="p-4"><p className="text-sm text-muted">{t.kind} · {t.city}</p><p className="mt-2 text-sm"><strong className="tabular">{active}</strong> socios · plan {t.saasPlan}</p><p className="mt-3 text-sm font-semibold group-hover:underline">Entrar como dueño →</p></div>
            </a>
          );
        })}
      </div>
      <a href="#/consola" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink p-5 text-white transition hover:bg-ink/90">
        <span><span className="font-display text-xl font-bold">Consola de Pulso</span><span className="block text-sm text-white/70">La vista del dueño del SaaS: ingresos recurrentes, gimnasios clientes, altas y planes.</span></span>
        <span className="rounded-lg bg-lime px-3 py-2 text-sm font-semibold text-ink">Entrar →</span>
      </a>
    </div>
  );
}

export function Console() {
  const { state } = useStore();
  const [creating, setCreating] = useState(false);
  const today = startOfDay();
  const rows = [
    ...state.tenants.map((t) => ({ id: t.id, slug: t.slug, name: t.name, city: t.city, saasPlan: t.saasPlan, members: t.members.filter((m) => status(m) !== "baja").length, createdAt: t.createdAt, lastActive: t.checkins[0]?.at ?? t.createdAt, color: t.color })),
    ...state.others.map((o) => ({ ...o, slug: "", color: "#9A978F" })),
  ];
  const mrr = rows.reduce((s, r) => s + SAAS_PRICE[r.saasPlan], 0);
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(today.getFullYear(), today.getMonth() - 11 + i + 1, 0); return { label: d.toLocaleDateString("es-AR", { month: "short" }), v: rows.filter((r) => r.createdAt <= iso(d)).reduce((s, r) => s + SAAS_PRICE[r.saasPlan], 0) }; });
  months[11].v = mrr;
  const max = Math.max(...months.map((m) => m.v), 1);
  const newThisMonth = rows.filter((r) => r.createdAt >= iso(new Date(today.getFullYear(), today.getMonth(), 1))).length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <PageHeader title="Consola de Pulso" sub="Métricas del negocio SaaS. Los precios y gimnasios son ficticios." actions={<button className={btnInk} onClick={() => setCreating(true)}>+ Nuevo gimnasio</button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="MRR" value={usd(mrr)} hint="ingreso recurrente mensual" />
        <Kpi label="Gimnasios" value={String(rows.length)} hint={`${newThisMonth} nuevos este mes`} />
        <Kpi label="Socios gestionados" value={rows.reduce((s, r) => s + r.members, 0).toLocaleString("es-AR")} hint="en todos los gimnasios" />
        <Kpi label="Ingreso por gimnasio" value={usd(Math.round(mrr / rows.length))} hint="promedio mensual" />
      </div>
      <section className={`${card} mt-4 p-5`}>
        <h2 className="font-semibold">MRR de los últimos 12 meses</h2>
        <svg viewBox="0 0 600 170" className="mt-4 w-full" role="img" aria-label="Evolución del MRR">
          {months.map((m, i) => { const h = (m.v / max) * 130; const w = 50; return (
            <g key={i}><title>{`${m.label}: ${usd(m.v)}`}</title>
              <rect x={i * w + 8} y={140 - h} width={w - 16} height={h} rx="4" fill={i === 11 ? "#C8F04A" : "#111"} />
              <text x={i * w + w / 2} y="158" fontSize="11" textAnchor="middle" fill="#66645E">{m.label.replace(".", "")}</text>
              {(i === 11 || i === 0) && <text x={i * w + w / 2} y={134 - h} fontSize="11" textAnchor="middle" fill="#111" fontWeight="600">{m.v}</text>}
            </g>); })}
        </svg>
      </section>
      <section className={`${card} mt-4 overflow-x-auto`}>
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">Gimnasio</th><th className="px-2 py-2.5">Plan</th><th className="px-2 py-2.5 text-right">Socios</th><th className="px-2 py-2.5 text-right">USD/mes</th><th className="px-2 py-2.5">Cliente desde</th><th className="px-2 py-2.5">Última actividad</th><th className="px-4 py-2.5" /></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-2.5"><span className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: r.color }} /><span className="font-semibold">{r.name}</span></span><span className="ml-5 text-xs text-muted">{r.city}</span></td>
              <td className="px-2 py-2.5">{r.saasPlan}</td><td className="tabular px-2 py-2.5 text-right">{r.members}</td><td className="tabular px-2 py-2.5 text-right">{SAAS_PRICE[r.saasPlan]}</td>
              <td className="px-2 py-2.5">{dShort(r.createdAt)} {new Date(r.createdAt).getFullYear()}</td>
              <td className="px-2 py-2.5 text-muted">{Date.now() - Date.parse(r.lastActive) < 864e5 ? "hoy" : dShort(r.lastActive)}</td>
              <td className="px-4 py-2.5 text-right">{r.slug ? <a href={`#/g/${r.slug}`} className="font-semibold hover:underline">Entrar →</a> : <span className="text-xs text-muted">datos resumidos</span>}</td>
            </tr>
          ))}</tbody>
        </table>
      </section>
      <Drawer open={creating} onClose={() => setCreating(false)} title="Alta de un gimnasio nuevo"><NewTenant onDone={() => setCreating(false)} /></Drawer>
    </div>
  );
}

const SWATCHES = ["#2563EB", "#E4572E", "#7C9A6B", "#8B5CF6", "#DB2777", "#0F766E", "#B45309", "#111111"];
function NewTenant({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useStore();
  const [f, setF] = useState({ name: "", city: "", template: 0, color: SWATCHES[3], saasPlan: "Inicial" as SaasPlan });
  const [err, setErr] = useState("");
  const slug = f.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 3) return setErr("Ingresá el nombre del gimnasio.");
    if (state.tenants.some((t) => t.slug === slug)) return setErr("Ya existe un gimnasio con ese nombre.");
    dispatch({ type: "createTenant", id: `t${Date.now().toString(36)}`, name: f.name.trim(), slug, template: f.template, color: f.color, city: f.city.trim() || "—", saasPlan: f.saasPlan });
    onDone(); go(`g/${slug}`);
  };
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <p className="text-sm text-muted">Crea un espacio aislado para el gimnasio con su marca, planes y grilla de clases de partida. En producción incluye subdominio propio (<span className="font-mono">{slug || "nombre"}.pulso.app</span>) y facturación automática.</p>
      <label className="block text-sm"><span className="font-semibold">Nombre</span><input className={`${inputCls} mt-1`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="block text-sm"><span className="font-semibold">Ciudad</span><input className={`${inputCls} mt-1`} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
      <fieldset className="text-sm"><legend className="font-semibold">Tipo de gimnasio (plantilla de planes y clases)</legend>
        <div className="mt-1 grid gap-2">{TEMPLATES.map((t, i) => <label key={t.slug} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 ${f.template === i ? "border-ink" : "border-line"}`}><input type="radio" name="tpl" checked={f.template === i} onChange={() => setF({ ...f, template: i })} />{t.kind}<span className="ml-auto text-xs text-muted">{t.plans.length} planes · {t.classes.length} clases</span></label>)}</div>
      </fieldset>
      <fieldset className="text-sm"><legend className="font-semibold">Color de marca</legend><div className="mt-1 flex flex-wrap gap-2">{SWATCHES.map((c) => <button type="button" key={c} onClick={() => setF({ ...f, color: c })} aria-label={`Color ${c}`} aria-pressed={f.color === c} className={`size-8 rounded-full ring-offset-2 ${f.color === c ? "ring-2 ring-ink" : ""}`} style={{ background: c }} />)}</div></fieldset>
      <fieldset className="text-sm"><legend className="font-semibold">Plan de Pulso</legend>
        <div className="mt-1 grid gap-2">{(Object.keys(SAAS_PRICE) as SaasPlan[]).map((p) => <label key={p} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2.5 ${f.saasPlan === p ? "border-ink" : "border-line"}`}><input type="radio" name="plan" checked={f.saasPlan === p} onChange={() => setF({ ...f, saasPlan: p })} /><span><strong>{p}</strong> <span className="text-muted">· {SAAS_LIMIT[p]}</span></span><span className="ml-auto tabular">{usd(SAAS_PRICE[p])}</span></label>)}</div>
      </fieldset>
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      <div className="flex gap-2"><button className={btnInk}>Crear gimnasio</button><button type="button" className={btnGhost} onClick={onDone}>Cancelar</button></div>
      <p className="text-xs text-muted">Se crea vacío, como un cliente recién llegado: el dueño empieza a cargar sus socios desde el panel.</p>
    </form>
  );
}
