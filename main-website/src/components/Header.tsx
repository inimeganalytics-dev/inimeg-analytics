import type { Dictionary } from "@/content";
import type { Locale } from "@/lib/site";
import { HeaderClient } from "./HeaderClient";

export function Header({ lang, t }: { lang: Locale; t: Dictionary }) {
  const links = [
    { href: `/${lang}#services`, label: t.nav.services },
    { href: `/${lang}#work`, label: t.nav.work },
    { href: `/${lang}#process`, label: t.nav.process },
    { href: `/${lang}#about`, label: t.nav.about },
  ];
  return (
    <HeaderClient
      lang={lang}
      links={links}
      cta={{ href: `/${lang}/contact`, label: t.nav.cta, short: t.nav.ctaShort }}
      labels={{ open: t.a11y.openMenu, close: t.a11y.closeMenu, nav: t.a11y.mainNav, language: t.a11y.language, home: t.a11y.home, contact: t.nav.contact }}
    />
  );
}
