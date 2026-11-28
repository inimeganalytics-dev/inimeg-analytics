"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { contactSchema, flattenErrors, type FieldErrors } from "@/lib/contact/schema";
import { budgetRanges, projectTypes, site } from "@/content/site";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success"; channel: string }
  | { kind: "fallback"; mailto: string }
  | { kind: "error"; message: string };

type Values = {
  name: string;
  company: string;
  email: string;
  phone: string;
  projectType: string;
  size: string;
  message: string;
  consent: boolean;
  website: string;
};

const empty: Values = { name: "", company: "", email: "", phone: "", projectType: "", size: "", message: "", consent: false, website: "" };

function buildMailto(v: Values) {
  const type = projectTypes.find((t) => t.value === v.projectType)?.label ?? "";
  const body = [`Nombre: ${v.name}`, `Empresa: ${v.company}`, `Email: ${v.email}`, v.phone && `Teléfono: ${v.phone}`, `Tipo de proyecto: ${type}`, v.size && `Superficie: ${budgetRanges.find((b) => b.value === v.size)?.label}`, "", v.message]
    .filter((l): l is string => typeof l === "string")
    .join("\n");
  return `mailto:${site.email}?subject=${encodeURIComponent(`Consulta: ${type} · ${v.company}`)}&body=${encodeURIComponent(body)}`;
}

export function ContactForm() {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const summaryRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status.kind === "success" || status.kind === "fallback") resultRef.current?.focus();
  }, [status.kind]);

  const validate = (v: Values) => {
    const r = contactSchema.safeParse(v);
    return r.success ? {} : flattenErrors(r.error);
  };

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched[key]) setErrors(validate(next));
  };

  const blur = (key: keyof Values) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validate(values));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, company: true, email: true, phone: true, projectType: true, size: true, message: true, consent: true });
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; channel?: string; message?: string; fields?: FieldErrors; error?: string };
      if (res.ok && data.ok) {
        setStatus({ kind: "success", channel: data.channel ?? "" });
        setValues(empty);
        setTouched({});
        return;
      }
      if (res.status === 422 && data.fields) {
        setErrors(data.fields);
        setStatus({ kind: "idle" });
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      if (res.status === 503 || res.status === 502) {
        setStatus({ kind: "fallback", mailto: buildMailto(values) });
        return;
      }
      setStatus({ kind: "error", message: data.message ?? "Ocurrió un error inesperado. Intente nuevamente." });
    } catch {
      setStatus({ kind: "fallback", mailto: buildMailto(values) });
    }
  }

  if (status.kind === "success") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="border border-ink p-8 outline-none md:p-12">
        <p className="eyebrow text-oxide">Consulta recibida</p>
        <h2 className="display mt-5 text-4xl md:text-5xl">Gracias. Le respondemos en 48 horas hábiles.</h2>
        <p className="mt-5 max-w-lg leading-relaxed text-ink-2">
          Un socio del estudio revisará su consulta y le escribirá con próximos pasos. Recuerde que este es un sitio demostrativo:
          {status.channel === "local" && " en modo local, la consulta quedó guardada en .data/leads.jsonl."}
          {status.channel === "resend" && " la consulta se envió por email al destinatario configurado."}
          {status.channel === "webhook" && " la consulta se envió al webhook configurado."}
          {status.channel === "discarded" && " la consulta fue descartada."}
        </p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => setStatus({ kind: "idle" })}>
          Enviar otra consulta
        </button>
      </div>
    );
  }

  if (status.kind === "fallback") {
    return (
      <div ref={resultRef} tabIndex={-1} role="alert" className="border border-ink p-8 outline-none md:p-12">
        <p className="eyebrow text-oxide">Envío alternativo</p>
        <h2 className="display mt-5 text-4xl">El envío automático no está disponible.</h2>
        <p className="mt-5 max-w-lg leading-relaxed text-ink-2">
          Sus datos no se perdieron: preparamos un correo con toda la información para que lo envíe desde su aplicación de email.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={status.mailto} className="btn btn-solid">
            Abrir correo con la consulta <span aria-hidden>→</span>
          </a>
          <button type="button" className="btn btn-ghost" onClick={() => setStatus({ kind: "idle" })}>
            Volver al formulario
          </button>
        </div>
      </div>
    );
  }

  const errorList = (Object.entries(errors) as [keyof Values, string][]).filter(([k]) => touched[k]);
  const field = (key: keyof Values) => ({
    id: `f-${key}`,
    name: key,
    "aria-invalid": touched[key] && errors[key as keyof FieldErrors] ? true : undefined,
    "aria-describedby": touched[key] && errors[key as keyof FieldErrors] ? `e-${key}` : undefined,
    onBlur: () => blur(key),
  });
  const err = (key: keyof Values) =>
    touched[key] && errors[key as keyof FieldErrors] ? (
      <p id={`e-${key}`} className="mt-2 text-sm text-oxide">
        {errors[key as keyof FieldErrors]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10" aria-describedby="form-note">
      {errorList.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="border-l-2 border-oxide bg-oxide/5 p-5 outline-none">
          <p className="font-medium">Revise {errorList.length === 1 ? "el siguiente campo" : `los siguientes ${errorList.length} campos`}:</p>
          <ul className="mt-2 list-inside list-disc text-sm text-ink-2">
            {errorList.map(([k, m]) => (
              <li key={k}>
                <a href={`#f-${k}`} className="underline underline-offset-2">
                  {m}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <label htmlFor="f-name" className="eyebrow">Nombre y apellido *</label>
          <input {...field("name")} className="field" autoComplete="name" required maxLength={80} value={values.name} onChange={(e) => set("name", e.target.value)} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="f-company" className="eyebrow">Empresa u organización *</label>
          <input {...field("company")} className="field" autoComplete="organization" required maxLength={100} value={values.company} onChange={(e) => set("company", e.target.value)} />
          {err("company")}
        </div>
        <div>
          <label htmlFor="f-email" className="eyebrow">Correo electrónico *</label>
          <input {...field("email")} type="email" inputMode="email" className="field" autoComplete="email" required maxLength={120} value={values.email} onChange={(e) => set("email", e.target.value)} />
          {err("email")}
        </div>
        <div>
          <label htmlFor="f-phone" className="eyebrow">Teléfono <span className="normal-case tracking-normal">(opcional)</span></label>
          <input {...field("phone")} type="tel" inputMode="tel" className="field" autoComplete="tel" maxLength={30} value={values.phone} onChange={(e) => set("phone", e.target.value)} />
          {err("phone")}
        </div>
        <div>
          <label htmlFor="f-projectType" className="eyebrow">Tipo de proyecto *</label>
          <select {...field("projectType")} className="field" required value={values.projectType} onChange={(e) => set("projectType", e.target.value)}>
            <option value="" disabled>Seleccione una opción</option>
            {projectTypes.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {err("projectType")}
        </div>
        <div>
          <label htmlFor="f-size" className="eyebrow">Superficie estimada <span className="normal-case tracking-normal">(opcional)</span></label>
          <select {...field("size")} className="field" value={values.size} onChange={(e) => set("size", e.target.value)}>
            {budgetRanges.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="f-message" className="eyebrow">Cuéntenos sobre el proyecto *</label>
          <span className="font-mono text-[0.68rem] text-stone" aria-hidden>{values.message.length}/2000</span>
        </div>
        <textarea
          {...field("message")}
          rows={5}
          className="field resize-y"
          required
          maxLength={2000}
          placeholder="Terreno o edificio, ubicación, etapa en la que está, plazos y cualquier dato útil."
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
        />
        {err("message")}
      </div>

      {/* Honeypot anti-bots: invisible para personas y lectores de pantalla */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="f-website">No completar este campo</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-2">
          <input
            {...field("consent")}
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0 accent-[var(--oxide)]"
            checked={values.consent}
            onChange={(e) => {
              setTouched((t) => ({ ...t, consent: true }));
              set("consent", e.target.checked);
            }}
          />
          Acepto que Halden use estos datos solo para responder esta consulta.
        </label>
        {err("consent")}
      </div>

      {status.kind === "error" && (
        <p role="alert" className="border-l-2 border-oxide pl-4 text-sm text-oxide">{status.message}</p>
      )}

      <div className="flex flex-col items-start gap-5 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p id="form-note" className="max-w-sm text-xs leading-relaxed text-stone">
          Sitio demostrativo: no envíe datos reales. * Campos obligatorios.
        </p>
        <button type="submit" className="btn btn-solid min-w-[200px] justify-center disabled:opacity-60" disabled={status.kind === "sending"} aria-busy={status.kind === "sending"}>
          {status.kind === "sending" ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border border-paper border-t-transparent" aria-hidden />
              Enviando…
            </>
          ) : (
            <>
              Enviar consulta <span aria-hidden>→</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
