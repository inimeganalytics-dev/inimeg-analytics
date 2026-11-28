import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-paper-2/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-ink-2">Objetos para escritorios que se sienten tan bien como se ven. Marca ficticia creada para demostrar una tienda online completa.</p>
        </div>
        <div>
          <p className="label-mono">Tienda</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/catalogo" className="hover:text-plan">Todos los productos</Link></li>
            <li><Link href="/catalogo?orden=newest" className="hover:text-plan">Novedades</Link></li>
            <li><Link href="/catalogo?stock=1" className="hover:text-plan">Disponibles hoy</Link></li>
          </ul>
        </div>
        <div>
          <p className="label-mono">Cuenta</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/cuenta" className="hover:text-plan">Mis pedidos</Link></li>
            <li><Link href="/ingresar" className="hover:text-plan">Ingresar</Link></li>
            <li><Link href="/registro" className="hover:text-plan">Crear cuenta</Link></li>
          </ul>
        </div>
        <div>
          <p className="label-mono">Envíos (demo)</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            <li>A todo el país</li>
            <li>Gratis desde $ 120.000</li>
            <li>Cambios sin cargo · 30 días</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-ink-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {"2026"} Plano — Desk Goods · Marca, productos y precios ficticios.</p>
          <p>
            Diseño y desarrollo:{" "}
            <a href={SITE.studioUrl} className="font-semibold text-ink hover:text-plan">INIMEG ANALYTICS</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
