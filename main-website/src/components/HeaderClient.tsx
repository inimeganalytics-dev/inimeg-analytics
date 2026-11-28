"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/site";
import { Logo } from "./Logo";
import { ArrowRight, IconClose, IconMenu } from "./Icons";

type Props = {
  lang: Locale;
  links: { href: string; label: string }[];
  cta: { href: string; label: string; short: string };
  labels: { open: string; close: string; nav: string; language: string; home: string; contact: string };
};

// Recuerda el idioma elegido para la próxima visita a "/" (lo lee proxy.ts).
function rememberLocale(l: Locale) {
  window.document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
}

export function HeaderClient({ lang, links, cta, labels }: Props) {
  const pathname = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cierra el menú al navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  // Bloquea el scroll del fondo mientras el menú está abierto.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const switchTo = (l: Locale) => pathname.replace(/^\/(es|en)(?=\/|$)/, `/${l}`);

  const langSwitch = (className = "") => (
    <div className={`flex items-center gap-1 font-mono text-xs ${className}`} role="group" aria-label={labels.language}>
      {(["es", "en"] as const).map((l) => (
        <Link
          key={l}
          href={switchTo(l)}
          hrefLang={l}
          onClick={() => rememberLocale(l)}
          aria-current={l === lang ? "true" : undefined}
          className={`px-2 py-1.5 uppercase tracking-[0.12em] rounded transition-colors ${
            l === lang ? "text-ink bg-paper-2" : "text-mute-500 hover:text-ink"
          }`}
        >
          {l}
        </Link>
      ))}
    </div>
  );

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,border-color] duration-300 border-b ${
        open
          ? "bg-paper border-line" // sin backdrop-filter: si no, el panel fixed queda contenido en el header
          : scrolled
            ? "bg-paper/90 backdrop-blur-md border-line"
            : "bg-paper/0 border-transparent"
      }`}
    >
      <div className="wrap flex h-16 md:h-[4.5rem] items-center justify-between gap-6">
        <Link href={`/${lang}`} aria-label={labels.home} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label={labels.nav} className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.95rem]">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-underline text-ink-700 hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          {langSwitch()}
          <Link href={cta.href} className="btn btn-primary !min-h-10 !py-2 !text-sm">
            {cta.label}
            <ArrowRight size={16} className="arrow" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {!open && (
            <Link href={cta.href} className="btn btn-primary !min-h-9 !px-3.5 !py-1.5 !text-[0.8rem] whitespace-nowrap">
              {cta.short}
            </Link>
          )}
        <button
          type="button"
          className="-mr-2 p-2"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? labels.close : labels.open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconClose size={24} /> : <IconMenu size={24} />}
        </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="lg:hidden fixed inset-x-0 top-16 bottom-0 bg-paper border-t border-line overflow-y-auto"
      >
        <nav aria-label={labels.nav} className="wrap flex flex-col py-8 min-h-full">
          <ul className="flex flex-col">
            {[...links, { href: `/${lang}/contact`, label: labels.contact }].map((l, i) => (
              <li key={l.href} className="border-b border-line">
                <Link href={l.href} className="flex items-baseline gap-4 py-5 text-3xl font-semibold tracking-tight">
                  <span className="label text-mute-500">0{i + 1}</span>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-10 flex items-center justify-between gap-4">
            {langSwitch()}
            <Link href={cta.href} className="btn btn-primary">
              {cta.label}
              <ArrowRight size={16} className="arrow" />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
