import Link from "next/link";
import { Suspense } from "react";
import { ProductArt } from "@/components/art/product-art";
import { HeroDesk } from "@/components/store/hero-desk";
import { ProductCard, ProductGridSkeleton } from "@/components/store/product-card";
import { getCategories, getFeaturedProducts } from "@/lib/data/store";
import { formatPrice, FREE_SHIPPING_FROM } from "@/lib/format";
import { SITE } from "@/lib/site";

const CATEGORY_ART: Record<string, [string, string]> = {
  "desk-mats": ["mat", "#8FA38A"],
  soportes: ["stand", "#C7C9CB"],
  teclados: ["keyboard", "#23324A"],
  iluminacion: ["lamp", "#C8613F"],
  organizacion: ["tray", "#D8C9AE"],
  cables: ["cable", "#C8613F"],
};

async function Featured() {
  const products = await getFeaturedProducts(4);
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

async function Categories() {
  const cats = await getCategories();
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      {cats.map((c, i) => {
        const [kind, color] = CATEGORY_ART[c.slug] ?? ["tray", "#D8C9AE"];
        return (
          <li key={c.id}>
            <Link href={`/categoria/${c.slug}`} className="group relative block overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-line transition hover:ring-ink">
              <div className="aspect-[16/10] overflow-hidden">
                <ProductArt kind={kind} color={color} view={i % 2 ? "plan" : "hero"} className="h-full w-full transition-transform duration-500 group-hover:scale-105" title={c.name} />
              </div>
              <div className="flex items-center justify-between gap-2 p-4">
                <div>
                  <p className="font-semibold tracking-tight">{c.name}</p>
                  <p className="label-mono mt-0.5">{c.count} productos</p>
                </div>
                <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full border border-line transition group-hover:border-ink group-hover:bg-ink group-hover:text-paper">→</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    currenciesAccepted: "ARS",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-16">
        <div className="animate-fade-up">
          <p className="label-mono flex items-center gap-2">
            <span className="inline-block h-px w-8 bg-plan" /> Colección 2026 · Objetos de escritorio
          </p>
          <h1 className="mt-5 text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[4.4rem]">
            Un escritorio en orden es un <span className="relative whitespace-nowrap text-plan">plano<svg aria-hidden viewBox="0 0 200 12" className="absolute -bottom-2 left-0 h-3 w-full"><path d="M2 8 C 50 2, 150 2, 198 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg></span> para pensar mejor.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-ink-2">
            Desk mats, soportes, teclados y luz pensados como un sistema. Menos cables a la vista, más espacio para trabajar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/catalogo" className="btn btn-primary h-12 px-6">Comprar ahora</Link>
            <Link href="/categoria/desk-mats" className="btn btn-ghost h-12 px-6">Ver desk mats</Link>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
            <div>
              <dt className="label-mono">Envío</dt>
              <dd className="mt-1 text-sm font-semibold">Gratis desde {formatPrice(FREE_SHIPPING_FROM)}</dd>
            </div>
            <div>
              <dt className="label-mono">Cambios</dt>
              <dd className="mt-1 text-sm font-semibold">30 días sin cargo</dd>
            </div>
            <div>
              <dt className="label-mono">Garantía</dt>
              <dd className="mt-1 text-sm font-semibold">2 años</dd>
            </div>
          </dl>
        </div>
        <div className="relative aspect-[8/7] overflow-hidden rounded-[22px] ring-1 ring-line shadow-[var(--shadow-soft)]">
          <HeroDesk />
          <div className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold backdrop-blur">Setup “Grafito” · desde {formatPrice(38900)}</div>
        </div>
      </section>

      {/* Categorías */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-labelledby="cats">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="label-mono">01 — Categorías</p>
            <h2 id="cats" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Armá tu escritorio por partes</h2>
          </div>
          <Link href="/catalogo" className="hidden text-sm font-semibold hover:text-plan sm:block">Ver todo →</Link>
        </div>
        <Suspense fallback={<div className="grid grid-cols-2 gap-4 md:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton aspect-[16/12]" />)}</div>}>
          <Categories />
        </Suspense>
      </section>

      {/* Destacados */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-labelledby="featured">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="label-mono">02 — Lo más elegido</p>
            <h2 id="featured" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Los esenciales de Plano</h2>
          </div>
          <Link href="/catalogo" className="text-sm font-semibold hover:text-plan">Ver catálogo →</Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <Featured />
        </Suspense>
      </section>

      {/* Editorial */}
      <section className="mx-4 my-12 overflow-hidden rounded-[24px] bg-ink text-paper sm:mx-6 xl:mx-auto xl:max-w-7xl">
        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
          <div>
            <p className="label-mono !text-paper/60">03 — Cómo diseñamos</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Todo empieza en un plano.</h2>
            <p className="mt-5 max-w-md text-paper/70">
              Cada pieza se dibuja en un módulo de 10 cm para que combine con las demás: la bandeja entra justo al lado del mat, el soporte deja lugar al teclado, la luz no refleja en la pantalla.
            </p>
            <ul className="mt-8 grid max-w-md grid-cols-2 gap-4 text-sm">
              {["Materiales nobles: lana, corcho, aluminio, madera", "Módulo de 10 cm compatible", "Embalaje sin plástico", "Repuestos disponibles"].map((t) => (
                <li key={t} className="flex gap-2"><span className="text-plan-soft">◆</span>{t}</li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="aspect-square overflow-hidden rounded-2xl"><ProductArt kind="keyboard" color="#23324A" view="plan" className="h-full w-full" title="Plano técnico del teclado" /></div>
            <div className="aspect-square overflow-hidden rounded-2xl"><ProductArt kind="lamp" color="#C8613F" view="hero" className="h-full w-full" title="Lámpara Faro" /></div>
            <div className="col-span-2 aspect-[2/1] overflow-hidden rounded-2xl"><ProductArt kind="riser" color="#C49A6C" view="scene" className="h-full w-full" title="Elevador Tabla en un escritorio" /></div>
          </div>
        </div>
      </section>
    </>
  );
}
