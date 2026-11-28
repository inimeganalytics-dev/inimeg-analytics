import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { projectTypes, budgetRanges } from "@/content/site";
import type { ContactInput } from "./schema";

export type DeliveryResult =
  | { ok: true; channel: "resend" | "webhook" | "local" }
  | { ok: false; reason: "not_configured" | "provider_error" };

const label = (list: readonly { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/**
 * Estrategia de entrega (ARCHITECTURE.md §4):
 * 1) RESEND_API_KEY + CONTACT_TO_EMAIL → email real
 * 2) CONTACT_WEBHOOK_URL → POST JSON
 * 3) Sin credenciales → .data/leads.jsonl (solo fuera de Vercel / serverless)
 */
export async function deliverLead(data: ContactInput, meta: { receivedAt: string; ip: string }): Promise<DeliveryResult> {
  const lead = {
    source: "halden-corporate-demo",
    receivedAt: meta.receivedAt,
    name: data.name,
    company: data.company,
    email: data.email,
    phone: data.phone,
    projectType: label(projectTypes, data.projectType),
    size: data.size ? label(budgetRanges, data.size) : "",
    message: data.message,
  };

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, CONTACT_WEBHOOK_URL } = process.env;

  if (RESEND_API_KEY && CONTACT_TO_EMAIL) {
    const rows = Object.entries(lead)
      .filter(([k]) => k !== "source")
      .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#6f6a5f">${k}</td><td style="padding:4px 0">${escapeHtml(String(v)).replace(/\n/g, "<br>")}</td></tr>`)
      .join("");
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL || "Halden demo <onboarding@resend.dev>",
        to: [CONTACT_TO_EMAIL],
        reply_to: data.email,
        subject: `Nueva consulta (demo Halden): ${lead.projectType} · ${data.company}`,
        html: `<h2>Nueva consulta desde el sitio demo de Halden</h2><table>${rows}</table>`,
        text: Object.entries(lead).map(([k, v]) => `${k}: ${v}`).join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);
    return res?.ok ? { ok: true, channel: "resend" } : { ok: false, reason: "provider_error" };
  }

  if (CONTACT_WEBHOOK_URL) {
    const res = await fetch(CONTACT_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);
    return res?.ok ? { ok: true, channel: "webhook" } : { ok: false, reason: "provider_error" };
  }

  // Modo local: no disponible en entornos serverless sin disco persistente.
  const onCloudflare = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
  if (process.env.VERCEL || onCloudflare || process.env.CONTACT_DISABLE_FILE_FALLBACK === "true") {
    return { ok: false, reason: "not_configured" };
  }
  try {
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "leads.jsonl"), JSON.stringify(lead) + "\n", "utf8");
    return { ok: true, channel: "local" };
  } catch {
    return { ok: false, reason: "not_configured" };
  }
}
