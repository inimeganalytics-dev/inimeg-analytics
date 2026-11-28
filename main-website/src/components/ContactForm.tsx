"use client";
import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { budgets, contactSchema, projectTypes, type ContactErrorKey } from "@/lib/contact-schema";
import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/site";
import { ArrowRight, IconAlert, IconCheck } from "./Icons";

type FormT = Dictionary["contact"]["form"];
type Status = "idle" | "sending" | "success" | "error" | "unavailable" | "rate_limited";
type Values = { name: string; company: string; email: string; type: string; budget: string; message: string; consent: boolean; website: string };
type Field = Exclude<keyof Values, "website">;

const empty = (type = ""): Values => ({ name: "", company: "", email: "", type, budget: "undefined", message: "", consent: false, website: "" });

export function ContactForm({
  lang,
  t,
  email,
  whatsapp,
  defaultType,
}: {
  lang: Locale;
  t: FormT;
  email?: string;
  whatsapp?: string;
  defaultType?: string;
}) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>(() => empty((projectTypes as readonly string[]).includes(defaultType ?? "") ? defaultType : ""));
  const [errors, setErrors] = useState<Partial<Record<Field, ContactErrorKey>>>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");

  const validate = (v: Values) => {
    const r = contactSchema.safeParse({ ...v, lang });
    const next: Partial<Record<Field, ContactErrorKey>> = {};
    if (!r.success) {
      for (const issue of r.error.issues) {
        const k = issue.path[0] as Field;
        if (k && !next[k]) next[k] = issue.message as ContactErrorKey;
      }
    }
    return next;
  };

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    const next = { ...values, [k]: val };
    setValues(next);
    if (touched[k as Field]) setErrors(validate(next));
  };
  const blur = (k: Field) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(values));
  };

  const plain = () =>
    `${t.name}: ${values.name}\n${t.company}: ${values.company || "-"}\n${t.email}: ${values.email}\n${t.type}: ${
      t.types[values.type as keyof FormT["types"]] ?? "-"
    }\n${t.budget}: ${t.budgets[values.budget as keyof FormT["budgets"]]}\n\n${values.message}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, email: true, type: true, message: true, consent: true });
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, lang }),
      });
      if (res.ok) return setStatus("success");
      const data = (await res.json().catch(() => ({}))) as { code?: string; fields?: Record<string, ContactErrorKey> };
      if (data.code === "validation" && data.fields) {
        setErrors(data.fields as Partial<Record<Field, ContactErrorKey>>);
        return setStatus("idle");
      }
      if (data.code === "unavailable") return setStatus("unavailable");
      if (data.code === "rate_limited") return setStatus("rate_limited");
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-xl bg-ink p-8 text-paper md:p-12" role="status" aria-live="polite">
        <span className="grid size-12 place-items-center rounded-full bg-signal text-ink">
          <IconCheck size={24} />
        </span>
        <h3 className="mt-8 text-3xl tracking-tight">{t.successTitle}</h3>
        <p className="mt-3 max-w-md text-mute-300">{t.successText}</p>
        <button
          type="button"
          className="btn btn-ghost mt-8 text-paper"
          onClick={() => {
            setValues(empty());
            setTouched({});
            setErrors({});
            setStatus("idle");
          }}
        >
          {t.again}
        </button>
      </div>
    );
  }

  const fid = (k: string) => `${id}-${k}`;
  const err = (k: Field) => (touched[k] || status !== "idle") && errors[k];
  const describedBy = (k: Field) => (err(k) ? `${fid(k)}-error` : undefined);
  const errorText = (k: Field) =>
    err(k) ? (
      <p id={`${fid(k)}-error`} className="mt-2 text-sm text-danger">
        {t.errors[errors[k]!]}
      </p>
    ) : null;
  const mailHref = email
    ? `mailto:${email}?subject=${encodeURIComponent(`${t.type}: ${values.name}`)}&body=${encodeURIComponent(plain())}`
    : undefined;
  const waHref = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(plain())}` : undefined;
  const hasErrors = Object.keys(errors).length > 0 && Object.keys(touched).length >= 4;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-x-8 gap-y-8 sm:grid-cols-2" aria-describedby={hasErrors ? `${id}-summary` : undefined}>
      {hasErrors && (
        <p id={`${id}-summary`} role="alert" className="sm:col-span-2 flex items-center gap-2 text-sm text-danger">
          <IconAlert size={16} /> {t.errors.summary}
        </p>
      )}

      <div>
        <label htmlFor={fid("name")} className="label text-mute-600">{t.name} *</label>
        <input
          id={fid("name")} name="name" type="text" autoComplete="name" required maxLength={120}
          className="field" value={values.name}
          onChange={(e) => set("name", e.target.value)} onBlur={() => blur("name")}
          aria-invalid={Boolean(err("name"))} aria-describedby={describedBy("name")}
        />
        {errorText("name")}
      </div>

      <div>
        <label htmlFor={fid("company")} className="label text-mute-600">
          {t.company} <span className="normal-case tracking-normal text-mute-500">· {t.companyHint}</span>
        </label>
        <input
          id={fid("company")} name="company" type="text" autoComplete="organization" maxLength={160}
          className="field" value={values.company} onChange={(e) => set("company", e.target.value)}
        />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={fid("email")} className="label text-mute-600">{t.email} *</label>
        <input
          id={fid("email")} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={200}
          className="field" value={values.email}
          onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")}
          aria-invalid={Boolean(err("email"))} aria-describedby={describedBy("email")}
        />
        {errorText("email")}
      </div>

      <div>
        <label htmlFor={fid("type")} className="label text-mute-600">{t.type} *</label>
        <select
          id={fid("type")} name="type" required className="field" value={values.type}
          onChange={(e) => set("type", e.target.value)} onBlur={() => blur("type")}
          aria-invalid={Boolean(err("type"))} aria-describedby={describedBy("type")}
        >
          <option value="" disabled>{t.typePlaceholder}</option>
          {projectTypes.map((k) => (
            <option key={k} value={k}>{t.types[k]}</option>
          ))}
        </select>
        {errorText("type")}
      </div>

      <div>
        <label htmlFor={fid("budget")} className="label text-mute-600">
          {t.budget} <span className="normal-case tracking-normal text-mute-500">· {t.budgetHint}</span>
        </label>
        <select id={fid("budget")} name="budget" className="field" value={values.budget} onChange={(e) => set("budget", e.target.value)}>
          {budgets.map((k) => (
            <option key={k} value={k}>{t.budgets[k]}</option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={fid("message")} className="label text-mute-600">{t.message} *</label>
        <textarea
          id={fid("message")} name="message" required rows={5} maxLength={4000}
          placeholder={t.messagePlaceholder} className="field resize-y placeholder:text-mute-400"
          value={values.message} onChange={(e) => set("message", e.target.value)} onBlur={() => blur("message")}
          aria-invalid={Boolean(err("message"))} aria-describedby={describedBy("message")}
        />
        <div className="flex justify-between gap-4">
          {errorText("message")}
          <span className="ml-auto mt-2 font-mono text-xs text-mute-500" aria-hidden="true">{values.message.length}/4000</span>
        </div>
      </div>

      {/* Honeypot: oculto para personas y lectores de pantalla */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={fid("website")}>Website</label>
        <input id={fid("website")} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-700">
          <input
            name="consent" type="checkbox" checked={values.consent}
            onChange={(e) => {
              set("consent", e.target.checked);
              setTouched((t) => ({ ...t, consent: true }));
            }}
            className="mt-0.5 size-4 shrink-0 accent-ink"
            aria-invalid={Boolean(err("consent"))} aria-describedby={describedBy("consent")}
          />
          <span>
            {t.consent}{" "}
            <Link href={`/${lang}/privacy`} className="underline underline-offset-2 hover:text-ink">{t.privacy}</Link>
          </span>
        </label>
        {errorText("consent")}
      </div>

      <div className="sm:col-span-2 flex flex-col gap-4">
        <button type="submit" className="btn btn-primary self-start" disabled={status === "sending"} aria-busy={status === "sending"}>
          {status === "sending" ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" aria-hidden="true" />
              {t.sending}
            </>
          ) : (
            <>
              {t.submit}
              <ArrowRight size={18} className="arrow" />
            </>
          )}
        </button>

        <div aria-live="polite">
          {(status === "error" || status === "rate_limited") && (
            <div className="rounded-lg border border-danger/30 bg-danger/5 p-4 text-sm" role="alert">
              <p className="font-medium text-danger">{t.errorTitle}</p>
              <p className="mt-1 text-ink-700">{status === "rate_limited" ? t.rateLimited : t.errorText}</p>
            </div>
          )}
          {status === "unavailable" && (
            <div className="rounded-lg border border-line bg-paper-2 p-4 text-sm" role="alert">
              <p className="text-ink-700">{t.unavailable}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {mailHref && <a href={mailHref} className="btn btn-primary !min-h-10 !text-sm">{t.sendByEmail}</a>}
                {waHref && <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-10 !text-sm">{t.sendByWhatsapp}</a>}
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
