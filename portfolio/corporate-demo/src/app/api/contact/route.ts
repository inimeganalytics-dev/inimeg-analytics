import { NextResponse, type NextRequest } from "next/server";
import { contactSchema, flattenErrors } from "@/lib/contact/schema";
import { deliverLead } from "@/lib/contact/deliver";
import { rateLimit } from "@/lib/contact/rate-limit";

const MAX_BODY = 10_000;

export async function POST(req: NextRequest) {
  const now = Date.now();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";

  const limit = rateLimit(ip, now);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", message: "Demasiados envíos. Intente nuevamente en unos minutos." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) {
    return NextResponse.json({ ok: false, error: "too_large", message: "El mensaje es demasiado largo." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json", message: "Solicitud inválida." }, { status: 400 });
  }

  // Honeypot: si un bot completó el campo oculto, respondemos OK sin entregar nada.
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ ok: true, channel: "discarded" });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "validation", message: "Revise los campos marcados.", fields: flattenErrors(parsed.error) },
      { status: 422 },
    );
  }

  const result = await deliverLead(parsed.data, { receivedAt: new Date(now).toISOString(), ip });
  if (result.ok) return NextResponse.json({ ok: true, channel: result.channel });

  if (result.reason === "not_configured") {
    return NextResponse.json(
      { ok: false, error: "not_configured", message: "El envío automático no está configurado en este entorno." },
      { status: 503 },
    );
  }
  return NextResponse.json(
    { ok: false, error: "provider_error", message: "No pudimos enviar su consulta en este momento." },
    { status: 502 },
  );
}
