import { useCallback, useState } from "react";
import { AGENTS, agent, fmtPrice, zoneName, type Lead, type Source, type Stage } from "../data/seed";
import { useStore } from "../lib/store";
import { inputCls } from "../lib/router";
import { Drawer } from "../components/Drawer";
import { Art } from "../components/Art";

const STAGES: { id: Stage; label: string; color: string }[] = [
  { id: "nuevo", label: "Nuevos", color: "#B5532E" }, { id: "contactado", label: "Contactados", color: "#C98A2E" }, { id: "visita", label: "Visita", color: "#5B5FA8" },
  { id: "oferta", label: "Oferta", color: "#3D6B5C" }, { id: "cerrado", label: "Cerrados", color: "#2F7D4F" }, { id: "perdido", label: "Perdidos", color: "#8A8178" },
];
const SRC: Record<Source, string> = { web: "Sitio web", portal: "Portal", whatsapp: "WhatsApp", instagram: "Instagram", referido: "Referido" };
const ago = (iso: string) => { const h = Math.round((Date.now() - Date.parse(iso)) / 36e5); return h < 1 ? "recién" : h < 24 ? `hace ${h} h` : `hace ${Math.round(h / 24)} d`; };

export function Pipeline({ toast }: { toast: (m: string, k?: "ok" | "error") => void }) {
  const { state, dispatch } = useStore();
  const [agentF, setAgentF] = useState("");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const leads = state.leads.filter((l) => (!agentF || l.agentId === agentF) && (!q || `${l.name} ${l.email} ${l.phone}`.toLowerCase().includes(q.toLowerCase())));
  const open = state.leads.find((l) => l.id === openId) ?? null;
  const close = useCallback(() => setOpenId(null), []);
  const stale = state.leads.filter((l) => l.stage === "nuevo" && Date.now() - Date.parse(l.createdAt) > 2 * 36e5).length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <input className={`${inputCls} w-56`} placeholder="Buscar contacto" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar contacto" />
          <select className={`${inputCls} w-auto`} value={agentF} onChange={(e) => setAgentF(e.target.value)} aria-label="Asesor"><option value="">Todo el equipo</option>{AGENTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
        </div>
        {stale > 0 && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900"><b>{stale} consultas nuevas</b> llevan más de 2 h sin respuesta.</p>}
      </div>
      <p className="text-sm text-muted">Arrastrá las tarjetas entre columnas para cambiar la etapa. Tocá una para ver el detalle.</p>
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="grid min-w-[1100px] grid-cols-6 gap-3">
          {STAGES.map((st) => {
            const col = leads.filter((l) => l.stage === st.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            return (
              <section key={st.id} aria-label={st.label} onDragOver={(e) => { e.preventDefault(); setOver(st.id); }} onDragLeave={() => setOver(null)}
                onDrop={() => { if (drag) { dispatch({ type: "stage", id: drag, stage: st.id }); toast(`Movido a ${st.label}`); } setDrag(null); setOver(null); }}
                className={`flex min-h-[420px] flex-col rounded-2xl p-2 transition-colors ${over === st.id ? "bg-sand ring-2 ring-clay/40" : "bg-[#F1EBE2]"}`}>
                <header className="flex items-center justify-between px-2 py-1.5"><span className="flex items-center gap-2 text-sm font-semibold"><span className="size-2.5 rounded-full" style={{ background: st.color }} />{st.label}</span><span className="text-xs text-muted">{col.length}</span></header>
                <ul className="space-y-2">
                  {col.map((l) => {
                    const p = state.properties.find((x) => x.id === l.propertyId)!;
                    return (
                      <li key={l.id}>
                        <button draggable onDragStart={() => setDrag(l.id)} onClick={() => setOpenId(l.id)} className="w-full rounded-xl border border-line bg-white p-3 text-left shadow-sm hover:border-clay/50">
                          <span className="flex items-center justify-between gap-2"><b className="truncate text-sm">{l.name}</b><span className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white" style={{ background: agent(l.agentId).color }} title={agent(l.agentId).name}>{agent(l.agentId).name.split(" ").map((w) => w[0]).join("")}</span></span>
                          <span className="mt-1 block truncate text-xs text-muted">{p.code} · {p.title}</span>
                          <span className="mt-2 flex items-center justify-between text-[11px] text-muted"><span className="rounded bg-sand px-1.5 py-0.5">{SRC[l.source]}</span><span>{ago(l.createdAt)}</span></span>
                          {l.visitAt && <span className="mt-1.5 block text-[11px] font-semibold text-[#5B5FA8]">Visita {new Date(l.visitAt).toLocaleString("es-AR", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      <Drawer open={!!open} onClose={close} title={open?.name ?? ""}>{open && <LeadDetail l={open} toast={toast} />}</Drawer>
    </div>
  );
}

function LeadDetail({ l, toast }: { l: Lead; toast: (m: string) => void }) {
  const { state, dispatch } = useStore();
  const p = state.properties.find((x) => x.id === l.propertyId)!;
  const [note, setNote] = useState("");
  const [visit, setVisit] = useState("");
  const wa = `https://wa.me/?text=${encodeURIComponent(`Hola ${l.name.split(" ")[0]}, soy ${agent(l.agentId).name} de Lumen. Te escribo por ${p.title} (${p.code}). ¿Cuándo te queda cómodo visitarla?`)}`;
  return (
    <div className="space-y-5 text-sm">
      <div className="flex gap-3 rounded-xl bg-sand p-3"><Art p={p} className="h-16 w-24 shrink-0 rounded-lg" /><div className="min-w-0"><b className="block truncate">{p.title}</b><span className="text-muted">{fmtPrice(p)} · {zoneName(p.zone)}</span><a href={`#/propiedad/${p.id}`} className="block text-clay hover:underline">Ver ficha pública</a></div></div>
      <dl className="grid grid-cols-2 gap-3"><div><dt className="text-xs text-muted">Email</dt><dd className="truncate font-medium">{l.email}</dd></div><div><dt className="text-xs text-muted">Teléfono</dt><dd className="font-medium">{l.phone}</dd></div><div><dt className="text-xs text-muted">Origen</dt><dd className="font-medium">{SRC[l.source]}</dd></div>{l.budget && <div><dt className="text-xs text-muted">Presupuesto</dt><dd className="font-medium">{l.budget}</dd></div>}</dl>
      <div className="grid grid-cols-2 gap-2">
        <label className="text-xs text-muted">Etapa<select className={`${inputCls} mt-1`} value={l.stage} onChange={(e) => { dispatch({ type: "stage", id: l.id, stage: e.target.value as Stage }); toast("Etapa actualizada"); }}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
        <label className="text-xs text-muted">Asesor<select className={`${inputCls} mt-1`} value={l.agentId} onChange={(e) => { dispatch({ type: "assign", id: l.id, agentId: e.target.value }); toast("Consulta reasignada"); }}>{AGENTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={wa} target="_blank" rel="noreferrer" onClick={() => dispatch({ type: "activity", id: l.id, activity: { kind: "whatsapp", text: "Mensaje de WhatsApp enviado con plantilla." } })} className="rounded-lg bg-[#25D366] px-3 py-2 font-semibold text-white">Responder por WhatsApp</a>
        <button onClick={() => { dispatch({ type: "activity", id: l.id, activity: { kind: "llamada", text: "Llamada realizada." } }); toast("Llamada registrada"); }} className="rounded-lg border border-line px-3 py-2 font-semibold">Registrar llamada</button>
      </div>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (!visit) return; dispatch({ type: "visit", id: l.id, at: new Date(visit).toISOString() }); toast("Visita agendada"); setVisit(""); }}>
        <label className="text-xs text-muted">Agendar visita<input type="datetime-local" className={`${inputCls} mt-1`} value={visit} onChange={(e) => setVisit(e.target.value)} /></label>
        <button className="rounded-lg bg-ink px-3 py-2.5 font-semibold text-white">Agendar</button>
      </form>
      <div>
        <h3 className="font-semibold">Historial</h3>
        <ol className="mt-2 space-y-3 border-l-2 border-line pl-4">
          {[...l.activity].reverse().map((a, i) => <li key={i} className="relative"><span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-clay" /><p>{a.text}</p><p className="text-xs text-muted">{new Date(a.at).toLocaleString("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {a.kind}</p></li>)}
        </ol>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; dispatch({ type: "activity", id: l.id, activity: { kind: "nota", text: note.trim() } }); setNote(""); }}>
          <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Agregar nota…" aria-label="Nota" />
          <button className="rounded-lg border border-line px-3 font-semibold">Guardar</button>
        </form>
      </div>
    </div>
  );
}

export function PropsAdmin({ toast }: { toast: (m: string) => void }) {
  const { state, dispatch } = useStore();
  const leadsBy = (id: string) => state.leads.filter((l) => l.propertyId === id).length;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="border-b border-line bg-sand/60 text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">Propiedad</th><th className="px-2 py-2.5">Asesor</th><th className="px-2 py-2.5 text-right">Visitas web</th><th className="px-2 py-2.5 text-right">Consultas</th><th className="px-2 py-2.5 text-right">Conv.</th><th className="px-2 py-2.5">Precio</th><th className="px-2 py-2.5">Estado</th><th className="px-4 py-2.5">Destacada</th></tr></thead>
        <tbody className="divide-y divide-line">
          {state.properties.map((p) => {
            const n = leadsBy(p.id);
            return (
              <tr key={p.id}>
                <td className="px-4 py-2"><a href={`#/propiedad/${p.id}`} className="font-medium hover:text-clay">{p.title}</a><span className="block text-xs text-muted">{p.code} · {zoneName(p.zone)} · publicada hace {p.publishedDaysAgo} días</span></td>
                <td className="px-2 py-2 text-xs">{agent(p.agentId).name}</td>
                <td className="tabular px-2 py-2 text-right">{p.views}</td>
                <td className="tabular px-2 py-2 text-right">{n}</td>
                <td className={`tabular px-2 py-2 text-right ${p.views > 300 && n === 0 ? "font-semibold text-red-700" : ""}`}>{((n / p.views) * 100).toFixed(1)} %</td>
                <td className="px-2 py-2"><input type="number" className={`${inputCls} w-32 py-1.5`} defaultValue={p.price} onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== p.price) { dispatch({ type: "property", id: p.id, patch: { price: v } }); toast(`Precio de ${p.code} actualizado`); } }} aria-label={`Precio ${p.code} en ${p.currency}`} /><span className="ml-1 text-xs text-muted">{p.currency}</span></td>
                <td className="px-2 py-2"><select className={`${inputCls} w-auto py-1.5`} value={p.status} onChange={(e) => { dispatch({ type: "property", id: p.id, patch: { status: e.target.value as typeof p.status } }); toast("Estado actualizado"); }} aria-label={`Estado ${p.code}`}>{["disponible", "reservada", p.op === "venta" ? "vendida" : "alquilada"].map((s) => <option key={s}>{s}</option>)}</select></td>
                <td className="px-4 py-2"><input type="checkbox" checked={p.featured} onChange={(e) => dispatch({ type: "property", id: p.id, patch: { featured: e.target.checked } })} className="size-4 accent-[#B5532E]" aria-label={`Destacar ${p.code}`} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function Metrics() {
  const { state } = useStore();
  const L = state.leads;
  const order: Stage[] = ["nuevo", "contactado", "visita", "oferta", "cerrado"];
  const reached = (s: Stage) => L.filter((l) => l.stage !== "perdido" ? order.indexOf(l.stage) >= order.indexOf(s) : l.activity.length - 2 >= order.indexOf(s)).length;
  const funnel = order.map((s) => ({ s, n: reached(s) }));
  const bySource = (Object.keys(SRC) as Source[]).map((s) => ({ s, n: L.filter((l) => l.source === s).length, won: L.filter((l) => l.source === s && l.stage === "cerrado").length }));
  const resp = L.filter((l) => l.activity.length > 1).map((l) => (Date.parse(l.activity[1].at) - Date.parse(l.activity[0].at)) / 36e5);
  const avgResp = resp.reduce((s, x) => s + x, 0) / (resp.length || 1);
  const maxSrc = Math.max(...bySource.map((x) => x.n), 1);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Consultas", String(L.length), "últimos 40 días"], ["Tasa de cierre", `${((L.filter((l) => l.stage === "cerrado").length / L.length) * 100).toFixed(0)} %`, "consultas que terminan en operación"], ["Respuesta promedio", `${avgResp.toFixed(0)} h`, "desde la consulta al primer contacto"], ["Visitas próximas", String(L.filter((l) => l.visitAt && Date.parse(l.visitAt) > Date.now()).length), "agendadas"]].map(([k, v, h]) => (
          <div key={k} className="rounded-2xl border border-line bg-white p-4"><p className="text-xs font-semibold tracking-wide text-muted uppercase">{k}</p><p className="mt-2 font-display text-3xl">{v}</p><p className="text-xs text-muted">{h}</p></div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white p-5"><h2 className="font-semibold">Embudo de ventas</h2>
          <ol className="mt-4 space-y-2">{funnel.map((f) => <li key={f.s} className="flex items-center gap-3 text-sm"><span className="w-24 capitalize">{STAGES.find((x) => x.id === f.s)!.label}</span><span className="h-7 rounded-md bg-clay/85" style={{ width: `${(f.n / (funnel[0].n || 1)) * 100}%`, minWidth: 28 }} /><span className="tabular text-muted">{f.n}</span></li>)}</ol>
        </section>
        <section className="rounded-2xl border border-line bg-white p-5"><h2 className="font-semibold">Consultas por origen</h2>
          <ul className="mt-4 space-y-2.5">{bySource.map((x) => <li key={x.s} className="text-sm"><div className="flex justify-between"><span>{SRC[x.s]}</span><span className="tabular text-muted">{x.n} · {x.won} cierres</span></div><div className="mt-1 h-2 rounded-full bg-sand"><div className="h-2 rounded-full bg-sage" style={{ width: `${(x.n / maxSrc) * 100}%` }} /></div></li>)}</ul>
        </section>
      </div>
      <section className="rounded-2xl border border-line bg-white p-5"><h2 className="font-semibold">Por asesor</h2>
        <table className="mt-3 w-full text-sm"><thead className="text-left text-xs text-muted uppercase"><tr><th className="py-1.5">Asesor</th><th className="py-1.5 text-right">Consultas</th><th className="py-1.5 text-right">En visita u oferta</th><th className="py-1.5 text-right">Cerradas</th><th className="py-1.5 text-right">Propiedades</th></tr></thead>
          <tbody className="divide-y divide-line">{AGENTS.map((a) => { const mine = L.filter((l) => l.agentId === a.id); return <tr key={a.id}><td className="py-2 font-medium">{a.name}</td><td className="tabular py-2 text-right">{mine.length}</td><td className="tabular py-2 text-right">{mine.filter((l) => l.stage === "visita" || l.stage === "oferta").length}</td><td className="tabular py-2 text-right">{mine.filter((l) => l.stage === "cerrado").length}</td><td className="tabular py-2 text-right">{state.properties.filter((p) => p.agentId === a.id).length}</td></tr>; })}</tbody></table>
      </section>
    </div>
  );
}
