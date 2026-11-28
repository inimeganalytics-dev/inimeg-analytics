import type { Dictionary } from "@/content";
import { site, whatsappLink, type Locale } from "@/lib/site";
import { ContactForm } from "./ContactForm";
import { IconChat, IconMail } from "./Icons";
import { SectionHeader } from "./Sections";

export function ContactSection({
  lang,
  t,
  defaultType,
  asPage = false,
}: {
  lang: Locale;
  t: Dictionary;
  defaultType?: string;
  asPage?: boolean;
}) {
  const wa = whatsappLink(t.contact.whatsappText);
  return (
    <section id="contact" className={asPage ? "pt-12 pb-24 md:pt-20" : "section"} aria-labelledby="contact-title">
      <div className="wrap">
        <div id="contact-title">
          {asPage ? (
            <div className="max-w-3xl">
              <p className="label flex items-center gap-3 text-mute-600">
                <span className="size-2 bg-signal" aria-hidden="true" />
                {t.contact.eyebrow}
              </p>
              <h1 className="display mt-6">{t.contact.title}</h1>
              <p className="mt-6 max-w-2xl text-lg text-ink-700">{t.contact.lead}</p>
            </div>
          ) : (
            <SectionHeader index="05" eyebrow={t.contact.eyebrow} title={t.contact.title} lead={t.contact.lead} />
          )}
        </div>
        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:col-span-3 space-y-8">
            <div>
              <p className="label text-mute-600">{t.contact.direct}</p>
              <ul className="mt-4 space-y-3">
                {site.email && (
                  <li>
                    <a href={`mailto:${site.email}`} className="group flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full border border-line group-hover:bg-ink group-hover:text-paper transition-colors"><IconMail size={18} /></span>
                      <span>
                        <span className="block text-xs text-mute-500">{t.contact.emailLabel}</span>
                        <span className="break-all text-sm group-hover:underline">{site.email}</span>
                      </span>
                    </a>
                  </li>
                )}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-full border border-line group-hover:bg-ink group-hover:text-paper transition-colors"><IconChat size={18} /></span>
                      <span>
                        <span className="block text-xs text-mute-500">{t.contact.whatsappLabel}</span>
                        <span className="text-sm group-hover:underline">+{site.whatsapp}</span>
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <p className="border-l-2 border-signal pl-4 text-sm text-ink-700">{t.contact.response}</p>
          </aside>
          <div className="lg:col-span-8 lg:col-start-5">
            <ContactForm lang={lang} t={t.contact.form} email={site.email} whatsapp={site.whatsapp} defaultType={defaultType} />
          </div>
        </div>
      </div>
    </section>
  );
}
