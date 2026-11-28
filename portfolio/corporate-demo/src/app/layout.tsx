import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { DemoRibbon } from "@/components/DemoRibbon";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/content/site";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });
const display = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Halden — Arquitectura e Ingeniería | Demo de INIMEG ANALYTICS",
    template: "%s · Halden (demo)",
  },
  description: site.description,
  applicationName: "Halden (demo)",
  authors: [{ name: "INIMEG ANALYTICS", url: site.studioUrl }],
  creator: "INIMEG ANALYTICS",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Halden — Arquitectura e Ingeniería (demo)",
    title: "Halden — Arquitectura e Ingeniería",
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "Halden — Arquitectura e Ingeniería (demo)", description: site.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#f2efe8",
  width: "device-width",
  initialScale: 1,
};

const orgLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.legalName,
  description: site.description,
  url: site.url,
  email: site.email,
  foundingDate: String(site.founded),
  areaServed: ["AR", "UY"],
  address: site.offices.map((o) => ({
    "@type": "PostalAddress",
    addressLocality: o.city,
    addressCountry: o.country,
  })),
  disambiguatingDescription: "Empresa ficticia. Proyecto demostrativo desarrollado por INIMEG ANALYTICS.",
  creator: { "@type": "Organization", name: "INIMEG ANALYTICS", url: site.studioUrl },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${sans.variable} ${mono.variable} ${display.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#contenido" className="sr-only z-[60] bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-12">
          Saltar al contenido
        </a>
        <DemoRibbon />
        <Header />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer />
        <JsonLd data={orgLd} />
      </body>
    </html>
  );
}
