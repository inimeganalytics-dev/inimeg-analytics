import { useState } from "react";
import { PageHeader } from "../components/ui";
import { postWebhook } from "../lib/engine";
import { btnPrimary, card } from "../lib/format";
import { inputCls } from "../lib/router";
import { useStore } from "../lib/store";

const SIM = [
  { icon: "✉️", name: "Correo del estudio", desc: "Lee el buzón comprobantes@ y envía los avisos con la firma del estudio.", prod: "Google Workspace o Microsoft 365 (OAuth)" },
  { icon: "💬", name: "WhatsApp Business", desc: "Avisos de vencimientos con plantillas aprobadas.", prod: "WhatsApp Business Platform (Cloud API)" },
  { icon: "🗂️", name: "Carpetas de clientes", desc: "Una carpeta por cliente y período con los comprobantes.", prod: "Google Drive, OneDrive o servidor del estudio" },
  { icon: "📊", name: "Planillas de IVA", desc: "Una fila por comprobante, lista para el aplicativo.", prod: "Google Sheets, Excel o el sistema contable" },
];
export function Integrations() {
  const { state, dispatch } = useStore();
  const [url, setUrl] = useState(state.settings.webhookUrl);
  const [res, setRes] = useState<{ ok: boolean; detail: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = () => dispatch({ type: "settings", patch: { webhookUrl: url.trim() } });
  const test = async () => {
    save(); setBusy(true); setRes(null);
    setRes(await postWebhook(url.trim(), { origen: "Ríos & Asoc. (demo INIMEG ANALYTICS)", evento: "prueba", fecha: new Date().toISOString(), mensaje: "Si ves esto, el webhook funciona." }));
    setBusy(false);
  };
  return (
    <>
      <PageHeader title="Integraciones" sub="Con qué sistemas se conectan los flujos. En esta demo las cuatro primeras son simuladas; el webhook es real y envía datos a la URL que cargues." />
      <section className={`${card} border-teal p-5 ring-1 ring-teal/30`}>
        <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="text-lg font-bold">🔗 Webhook</h2><span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">Real</span></div>
        <p className="mt-1 max-w-2xl text-sm text-muted">Los pasos “Avisar a otro sistema” mandan un POST con el resumen de cada ejecución (flujo, casos, errores). Sirve para conectar con n8n, Make, Zapier, un CRM o un canal de Slack.</p>
        <p className="mt-2 max-w-2xl text-sm">Para probarlo: abrí <a className="font-semibold text-teal underline" href="https://webhook.site" target="_blank" rel="noopener noreferrer">webhook.site</a>, copiá tu URL única, pegala acá y tocá “Enviar prueba”. No uses URLs con datos privados: es una demo pública.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="wh">URL del webhook</label>
          <input id="wh" className={`${inputCls} max-w-xl flex-1 font-mono text-xs`} placeholder="https://webhook.site/…" value={url} onChange={(e) => setUrl(e.target.value)} onBlur={save} inputMode="url" />
          <button className={btnPrimary} onClick={test} disabled={busy || !url.trim()}>{busy ? "Enviando…" : "Enviar prueba"}</button>
        </div>
        {res && <p role="status" className={`mt-3 text-sm ${res.ok ? "text-emerald-700" : "text-red-700"}`}>{res.ok ? "✓ " : "✕ "}{res.detail}</p>}
        <p className="mt-3 text-xs text-muted">La URL queda guardada solo en este navegador. El envío sale directo desde tu navegador, sin pasar por servidores de INIMEG ANALYTICS.</p>
      </section>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {SIM.map((s) => (
          <section key={s.name} className={`${card} p-5`}>
            <div className="flex items-start justify-between gap-2"><h2 className="font-bold"><span aria-hidden>{s.icon}</span> {s.name}</h2><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">Simulada</span></div>
            <p className="mt-1 text-sm text-muted">{s.desc}</p>
            <p className="mt-3 text-xs"><span className="text-muted">En producción:</span> {s.prod}</p>
          </section>
        ))}
      </div>
    </>
  );
}
