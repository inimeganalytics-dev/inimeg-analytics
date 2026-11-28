import { useState } from "react";
import { z } from "zod";
import { Drawer } from "../components/Drawer";
import { RunDetail } from "../components/RunDetail";
import { PageHeader } from "../components/ui";
import { iso, OBLIGATIONS, startOfDay, type Client } from "../data/seed";
import { formatCuit, validCuit } from "../lib/cuit";
import { btnGhost, btnPrimary, card, dShort } from "../lib/format";
import { go, inputCls, type Loc } from "../lib/router";
import { useStore } from "../lib/store";
import { useRunner } from "../lib/useRunner";
import { LivePanel } from "./Flows";

const schema = z.object({
  name: z.string().trim().min(3, "Ingresá el nombre o razón social"),
  cuit: z.string().refine(validCuit, "CUIT inválido: revisá el dígito verificador"),
  regime: z.enum(["RI", "Mono"]),
  contact: z.string().trim().min(2, "Ingresá un nombre de contacto"),
  email: z.string().trim().email("Email inválido"),
  phone: z.string().trim().min(8, "Teléfono incompleto"),
  channel: z.enum(["email", "whatsapp"]),
});

export function Clients({ loc }: { loc: Loc }) {
  const { state } = useStore();
  const [q, setQ] = useState("");
  const [reg, setReg] = useState("");
  const [staff, setStaff] = useState("");
  const isNew = loc.q.get("nuevo") === "1";
  const today = iso(startOfDay());
  const next = (c: Client) => state.dues.filter((d) => d.clientId === c.id && !d.done && d.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const rows = state.clients.filter((c) => (!q || `${c.name} ${c.cuit} ${c.contact}`.toLowerCase().includes(q.toLowerCase())) && (!reg || c.regime === reg) && (!staff || c.staffId === staff));
  return (
    <>
      <PageHeader title="Clientes" sub={`${state.clients.length} clientes del estudio. Nombres, CUIT y contactos son ficticios.`} actions={<button className={btnPrimary} onClick={() => go("clientes", { nuevo: "1" })}>+ Nuevo cliente</button>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <input className={`${inputCls} max-w-xs`} placeholder="Buscar por nombre, CUIT o contacto" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
        <select aria-label="Régimen" className={`${inputCls} w-auto`} value={reg} onChange={(e) => setReg(e.target.value)}><option value="">Todos los regímenes</option><option value="RI">Responsable Inscripto</option><option value="Mono">Monotributo</option></select>
        <select aria-label="Responsable" className={`${inputCls} w-auto`} value={staff} onChange={(e) => setStaff(e.target.value)}><option value="">Todo el equipo</option>{state.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[860px] text-sm">
          <thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">Cliente</th><th className="px-2 py-2.5">CUIT</th><th className="px-2 py-2.5">Régimen</th><th className="px-2 py-2.5">Responsable</th><th className="px-2 py-2.5">Canal</th><th className="px-2 py-2.5 text-right">Doc. pendiente</th><th className="px-4 py-2.5">Próximo vencimiento</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((c) => { const n = next(c); return (
            <tr key={c.id}>
              <td className="px-4 py-2.5"><span className="font-semibold">{c.name}</span><span className="block text-xs text-muted">{c.contact} · {c.email || <span className="text-red-700">sin email</span>}</span></td>
              <td className="tabular px-2 py-2.5 font-mono text-xs">{c.cuit}</td>
              <td className="px-2 py-2.5">{c.regime === "RI" ? "R. Inscripto" : "Monotributo"}</td>
              <td className="px-2 py-2.5">{state.staff.find((s) => s.id === c.staffId)?.name}</td>
              <td className="px-2 py-2.5">{c.channel === "email" ? "✉️ Email" : "💬 WhatsApp"}</td>
              <td className={`tabular px-2 py-2.5 text-right ${c.docsPending ? "font-semibold text-amber" : "text-muted"}`}>{c.docsPending}</td>
              <td className="px-4 py-2.5">{n ? <>{OBLIGATIONS[n.obligation].label} <span className="text-muted">· {dShort(n.date)}</span></> : "—"}</td>
            </tr>); })}</tbody>
        </table>
      </div>
      <Drawer open={isNew} onClose={() => go("clientes")} title="Alta de cliente nuevo"><NewClientForm /></Drawer>
    </>
  );
}

function NewClientForm() {
  const { state } = useStore();
  const flow = state.flows.find((f) => f.id === "f4")!;
  const { live, run, busy, clear } = useRunner(420);
  const [f, setF] = useState({ name: "", cuit: "", regime: "Mono", contact: "", email: "", phone: "", channel: "email" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [show, setShow] = useState<string | null>(null);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));
  const cuitOk = validCuit(f.cuit);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) return setErr(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])));
    setErr({});
    run(flow, { trigger: "evento", newClient: { ...r.data, cuit: formatCuit(r.data.cuit) } });
  };
  if (live) return (
    <div className="space-y-4">
      <LivePanel live={live} flow={flow} onClose={() => { clear(); go("clientes"); }} onOpen={setShow} />
      {live.done && <div className="flex gap-2"><button className={btnGhost} onClick={() => { clear(); setF({ name: "", cuit: "", regime: "Mono", contact: "", email: "", phone: "", channel: "email" }); }}>Cargar otro</button><button className={btnPrimary} onClick={() => { clear(); go("clientes"); }}>Ver clientes</button></div>}
      {show && state.runs.find((r) => r.id === show) && <div className="border-t border-line pt-4"><RunDetail run={state.runs.find((r) => r.id === show)!} /></div>}
    </div>
  );
  const field = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm"><span className="font-semibold">{label}</span><input className={`${inputCls} mt-1 ${err[k] ? "border-red-400" : ""}`} value={f[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!err[k]} {...props} />{err[k] && <span className="mt-1 block text-xs text-red-700">{err[k]}</span>}</label>
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <p className="text-sm text-muted">Al enviar se ejecuta el flujo <a className="font-semibold text-teal" href="#/flujos/f4">Alta de cliente nuevo</a>. La validación del CUIT es real (dígito verificador); probá con <button type="button" className="font-mono text-teal underline" onClick={() => set("cuit", "20-12345678-6")}>20-12345678-6</button> (válido) o cambiá el último número.</p>
      {field("name", "Nombre o razón social", { autoComplete: "organization" })}
      <label className="block text-sm"><span className="font-semibold">CUIT</span><input className={`${inputCls} mt-1 font-mono ${err.cuit ? "border-red-400" : ""}`} value={f.cuit} onChange={(e) => set("cuit", e.target.value)} placeholder="20-12345678-6" inputMode="numeric" aria-invalid={!!err.cuit} />
        {f.cuit.replace(/\D/g, "").length === 11 ? <span className={`mt-1 block text-xs ${cuitOk ? "text-emerald-700" : "text-red-700"}`}>{cuitOk ? "✓ Dígito verificador correcto" : "✕ El dígito verificador no coincide"}</span> : err.cuit && <span className="mt-1 block text-xs text-red-700">{err.cuit}</span>}</label>
      <fieldset className="text-sm"><legend className="font-semibold">Régimen</legend><div className="mt-1 flex gap-4">{[["Mono", "Monotributo"], ["RI", "Responsable Inscripto"]].map(([v, l]) => <label key={v} className="flex items-center gap-1.5"><input type="radio" name="regime" checked={f.regime === v} onChange={() => set("regime", v)} className="accent-[#0E7C74]" />{l}</label>)}</div></fieldset>
      {field("contact", "Persona de contacto", { autoComplete: "name" })}
      <div className="grid gap-4 sm:grid-cols-2">{field("email", "Email", { type: "email", autoComplete: "email" })}{field("phone", "Teléfono", { type: "tel", autoComplete: "tel" })}</div>
      <fieldset className="text-sm"><legend className="font-semibold">Canal preferido</legend><div className="mt-1 flex gap-4">{[["email", "Email"], ["whatsapp", "WhatsApp"]].map(([v, l]) => <label key={v} className="flex items-center gap-1.5"><input type="radio" name="channel" checked={f.channel === v} onChange={() => set("channel", v)} className="accent-[#0E7C74]" />{l}</label>)}</div></fieldset>
      <button className={`${btnPrimary} w-full`} disabled={busy || !flow.active}>{flow.active ? "Dar de alta y ejecutar flujo" : "El flujo de alta está pausado"}</button>
    </form>
  );
}
