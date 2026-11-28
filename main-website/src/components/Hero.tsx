import Link from "next/link";
import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/site";
import { ArrowRight } from "./Icons";

const bars = [38, 52, 44, 61, 57, 73, 66, 82, 71, 88, 79, 94];

function DashboardMock({ t }: { t: Dictionary }) {
  return (
    <div className="relative rounded-xl bg-ink text-paper shadow-[0_40px_80px_-30px_rgba(11,12,14,0.55)] ring-1 ring-ink-700 overflow-hidden">
      {/* barra de navegador */}
      <div className="flex items-center gap-3 border-b border-ink-700 px-4 py-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-ink-600" />
          <span className="size-2.5 rounded-full bg-ink-600" />
          <span className="size-2.5 rounded-full bg-ink-600" />
        </div>
        <div className="flex-1 truncate rounded-md bg-ink-800 px-3 py-1 font-mono text-[0.68rem] text-mute-400">{t.mock.url}</div>
      </div>
      <div className="grid grid-cols-[3.25rem_1fr]">
        {/* sidebar */}
        <div className="flex flex-col items-center gap-4 border-r border-ink-700 py-5" aria-hidden="true">
          <span className="size-6 rounded bg-signal" />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1.5 w-5 rounded-full ${i === 0 ? "bg-paper" : "bg-ink-600"}`} />
          ))}
        </div>
        <div className="p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium">{t.mock.title}</p>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-mute-500">{t.mock.period}</p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {t.mock.kpis.map((k) => (
              <div key={k.label} className="rounded-lg bg-ink-800 px-3 py-2.5">
                <p className="truncate text-[0.65rem] text-mute-400">{k.label}</p>
                <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{k.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg bg-ink-800 p-3">
            <p className="text-[0.65rem] text-mute-400">{t.mock.chart}</p>
            <div className="mt-3 flex h-20 items-end gap-1.5" aria-hidden="true">
              {bars.map((h, i) => (
                <span
                  key={i}
                  className={`grow-bar flex-1 rounded-sm ${i === bars.length - 1 ? "bg-signal" : "bg-ink-600"}`}
                  style={{ height: `${h}%`, animationDelay: `${300 + i * 45}ms` }}
                />
              ))}
            </div>
          </div>
          <ul className="mt-3 divide-y divide-ink-700 text-[0.72rem]">
            {t.mock.rows.map((r, i) => (
              <li key={r.name} className="flex items-center justify-between py-2">
                <span className="text-mute-300">{r.name}</span>
                <span className={`font-mono text-[0.62rem] uppercase tracking-[0.1em] ${i === 0 ? "text-ok" : "text-mute-400"}`}>{r.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function TerminalMock({ t }: { t: Dictionary }) {
  return (
    <div className="rounded-lg bg-paper ring-1 ring-line shadow-[0_24px_48px_-24px_rgba(11,12,14,0.35)] px-4 py-3.5 font-mono text-[0.68rem] leading-relaxed text-ink-700 w-[15.5rem]">
      <p className="text-mute-500">$ npm run deploy</p>
      {t.mock.deploy.map((line, i) => (
        <p key={line} className="flex items-center gap-2">
          <span className={i === t.mock.deploy.length - 1 ? "text-signal-deep" : "text-ok"}>✓</span>
          {line}
        </p>
      ))}
      <p className="text-mute-500">
        $ <span className="blink inline-block h-3 w-1.5 translate-y-0.5 bg-ink" />
      </p>
    </div>
  );
}

export function Hero({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="grid-lines pointer-events-none absolute inset-0 text-ink [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="wrap relative grid gap-14 pt-10 pb-20 md:pt-16 lg:grid-cols-12 lg:gap-8 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-7 flex flex-col">
          <p className="label flex items-center gap-3 text-mute-600" data-reveal>
            <span className="size-2 bg-signal" aria-hidden="true" />
            {t.hero.kicker}
          </p>
          <h1 className="display mt-8" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
            {t.hero.titleA} <span className="serif-accent text-[1.08em]">{t.hero.titleAccent}</span> {t.hero.titleB}
          </h1>
          <p className="mt-8 max-w-xl text-lg text-ink-700 md:text-xl md:leading-relaxed" data-reveal style={{ ["--reveal-delay" as string]: "160ms" }}>
            {t.hero.lead}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3" data-reveal style={{ ["--reveal-delay" as string]: "240ms" }}>
            <Link href={`/${lang}/contact`} className="btn btn-primary">
              {t.hero.primary}
              <ArrowRight size={18} className="arrow" />
            </Link>
            <Link href={`/${lang}#work`} className="btn btn-ghost">
              {t.hero.secondary}
            </Link>
          </div>
          <p className="mt-5 text-sm text-mute-600" data-reveal style={{ ["--reveal-delay" as string]: "300ms" }}>
            {t.hero.note}
          </p>
          <ul className="mt-auto hidden flex-wrap gap-2 pt-14 lg:flex" aria-label="Stack">
            {t.hero.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-line px-3 py-1 font-mono text-[0.7rem] text-mute-600">
                {tag}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative lg:col-span-5 lg:pl-4" role="img" aria-label={t.a11y.illustrative} data-reveal style={{ ["--reveal-delay" as string]: "200ms" }}>
          <div className="relative mx-auto max-w-[34rem] lg:mt-6">
            <span aria-hidden="true" className="absolute -top-4 -right-4 hidden size-24 border border-ink/15 sm:block" />
            <DashboardMock t={t} />
            <div className="absolute -bottom-10 -left-4 hidden sm:block lg:-left-16">
              <TerminalMock t={t} />
            </div>
            <span aria-hidden="true" className="absolute -bottom-3 right-6 size-6 bg-signal" />
          </div>
        </div>
      </div>

      {/* Franja de capacidades */}
      <div className="relative border-y border-line bg-paper overflow-hidden" aria-label={t.nav.services}>
        <div className="marquee flex w-max">
          {[0, 1].map((dup) => (
            <ul key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
              {t.strip.map((s) => (
                <li key={s} className="flex items-center gap-6 px-6 py-4 font-mono text-xs uppercase tracking-[0.14em] text-ink-700">
                  {s}
                  <span className="text-signal" aria-hidden="true">/</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
