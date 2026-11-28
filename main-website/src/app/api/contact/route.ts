import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/contact-schema";
import { deliverContact } from "@/lib/contact-delivery";

// Límite simple por IP en memoria (por instancia). Suficiente para frenar abuso básico;
// para tráfico alto, reemplazar por Upstash/Redis (ver README).
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return NextResponse.json({ ok: false, code: "rate_limited" }, { status: 429 });

  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) return NextResponse.json({ ok: false, code: "bad_request" }, { status: 415 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, code: "bad_request" }, { status: 400 });
  }

  // Honeypot: respondemos OK sin procesar para no dar pistas al bot.
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    return NextResponse.json({ ok: false, code: "validation", fields }, { status: 422 });
  }

  const result = await deliverContact(parsed.data);
  if (result.ok) return NextResponse.json({ ok: true });
  if (result.reason === "no_provider") return NextResponse.json({ ok: false, code: "unavailable" }, { status: 503 });
  return NextResponse.json({ ok: false, code: "error" }, { status: 502 });
}
