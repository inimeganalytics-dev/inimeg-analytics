import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { ContactData } from "./contact-schema";

// Estrategia de entrega (ver documentation/ARCHITECTURE.md §4):
// 1) Resend  2) Webhook  3) Archivo local (.data/leads.jsonl) fuera de entornos serverless.
export type DeliveryResult = { ok: true; provider: string } | { ok: false; reason: "no_provider" | "provider_error" };

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(d: ContactData) {
  const rows: [string, string][] = [
    ["Nombre", d.name],
    ["Empresa", d.company || "—"],
    ["Email", d.email],
    ["Tipo de proyecto", d.type],
    ["Presupuesto", d.budget],
    ["Idioma", d.lang],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${d.message}`;
  const html = `<h2 style="font-family:sans-serif">Nueva consulta desde inimeg analytics</h2>
<table style="font-family:sans-serif;font-size:14px">${rows
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5E626B">${k}</td><td>${escape(v)}</td></tr>`)
    .join("")}</table>
<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escape(d.message)}</p>`;
  return { text, html };
}

async function viaResend(d: ContactData): Promise<boolean> {
  const { text, html } = render(d);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "INIMEG ANALYTICS <onboarding@resend.dev>",
      to: process.env.CONTACT_TO_EMAIL!.split(",").map((s) => s.trim()),
      reply_to: d.email,
      subject: `Nueva consulta: ${d.name}${d.company ? ` (${d.company})` : ""} — ${d.type}`,
      text,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.error("[contact] Resend error", res.status, await res.text().catch(() => ""));
  return res.ok;
}

async function viaWebhook(d: ContactData): Promise<boolean> {
  const res = await fetch(process.env.CONTACT_WEBHOOK_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source: "inimeg-main-website", receivedAt: new Date().toISOString(), ...d }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.error("[contact] Webhook error", res.status);
  return res.ok;
}

async function viaFile(d: ContactData): Promise<boolean> {
  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "leads.jsonl"), JSON.stringify({ receivedAt: new Date().toISOString(), ...d }) + "\n");
  return true;
}

export async function deliverContact(d: ContactData): Promise<DeliveryResult> {
  try {
    if (process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
      return (await viaResend(d)) ? { ok: true, provider: "resend" } : { ok: false, reason: "provider_error" };
    }
    if (process.env.CONTACT_WEBHOOK_URL) {
      return (await viaWebhook(d)) ? { ok: true, provider: "webhook" } : { ok: false, reason: "provider_error" };
    }
    // En plataformas serverless el disco es efímero: no fingimos que se guardó.
    const serverless = Boolean(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
    if (!serverless && process.env.CONTACT_DISABLE_FILE_FALLBACK !== "true") {
      await viaFile(d);
      return { ok: true, provider: "file" };
    }
    return { ok: false, reason: "no_provider" };
  } catch (err) {
    console.error("[contact] delivery failed", err);
    return { ok: false, reason: "provider_error" };
  }
}
