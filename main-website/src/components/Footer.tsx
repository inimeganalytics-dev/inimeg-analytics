import Link from "next/link";
import type { Dictionary } from "@/content";
import { site, whatsappLink, type Locale } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer({ lang, t }: { lang: Locale; t: Dictionary }) {
  const year = new Date().getFullYear();
  const wa = whatsappLink(t.contact.whatsappText);
  return (
    <footer className="bg-ink text-mute-300">
      <div className="wrap pt-20 pb-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo tone="dark" />
            <p className="mt-6 max-w-sm text-paper text-2xl leading-tight tracking-tight font-medium">{t.footer.tagline}</p>
            <p className="mt-6 text-sm text-mute-400">{t.footer.location}</p>
          </div>
          <nav className="md:col-span-2" aria-label={t.footer.sections}>
            <p className="label text-mute-500 mb-4">{t.footer.sections}</p>
            <ul className="space-y-2.5 text-sm">
              {[
                [`/${lang}#services`, t.nav.services],
                [`/${lang}#work`, t.nav.work],
                [`/${lang}#process`, t.nav.process],
                [`/${lang}#about`, t.nav.about],
                [`/${lang}/contact`, t.nav.contact],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="link-underline hover:text-paper">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="md:col-span-3" aria-label={t.footer.services}>
            <p className="label text-mute-500 mb-4">{t.footer.services}</p>
            <ul className="space-y-2.5 text-sm">
              {t.services.items.map((s) => (
                <li key={s.slug}>
                  <Link href={`/${lang}/services/${s.slug}`} className="link-underline hover:text-paper">{s.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-2">
            <p className="label text-mute-500 mb-4">{t.footer.contact}</p>
            <ul className="space-y-2.5 text-sm">
              {site.email && (
                <li><a href={`mailto:${site.email}`} className="link-underline hover:text-paper break-all">{site.email}</a></li>
              )}
              {wa && (
                <li><a href={wa} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-paper">WhatsApp</a></li>
              )}
              {site.linkedin && (
                <li><a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-paper">LinkedIn</a></li>
              )}
              {site.github && (
                <li><a href={site.github} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-paper">GitHub</a></li>
              )}
              <li><Link href={`/${lang}/contact`} className="link-underline hover:text-paper">{t.nav.cta}</Link></li>
            </ul>
          </div>
        </div>

        <div aria-hidden="true" className="mt-20 select-none overflow-hidden">
          <p className="text-[clamp(4rem,24.5vw,22rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-ink-800">
            INIMEG<span className="text-signal">.</span>
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-ink-700 pt-6 text-xs text-mute-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {site.name} · {site.founder}. {t.footer.rights}</p>
          <Link href={`/${lang}/privacy`} className="link-underline hover:text-paper">{t.footer.privacy}</Link>
        </div>
      </div>
    </footer>
  );
}
