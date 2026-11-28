"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SearchBox } from "./search-box";

export function MobileMenu({ categories, user }: { categories: { slug: string; name: string }[]; user: { name: string; admin: boolean } | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen(true)} className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-paper-2" aria-label="Abrir menú" aria-expanded={open}>
        <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
          <path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Menú">
          <button className="absolute inset-0 bg-ink/40" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
          <nav className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-fade-up flex-col gap-1 overflow-y-auto bg-paper p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="label-mono">Menú</span>
              <button onClick={() => setOpen(false)} className="h-9 w-9 rounded-full hover:bg-paper-2" aria-label="Cerrar">✕</button>
            </div>
            <SearchBox className="mb-4 block [&_input]:w-full [&_input]:focus:w-full" />
            <Link href="/catalogo" className="rounded-lg px-3 py-3 text-lg font-semibold hover:bg-paper-2">Toda la tienda</Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/categoria/${c.slug}`} className="rounded-lg px-3 py-3 text-lg hover:bg-paper-2">
                {c.name}
              </Link>
            ))}
            <hr className="my-3 border-line" />
            {user ? (
              <>
                <Link href="/cuenta" className="rounded-lg px-3 py-3 hover:bg-paper-2">Mi cuenta · {user.name}</Link>
                {user.admin && <Link href="/admin" className="rounded-lg px-3 py-3 font-semibold text-plan hover:bg-paper-2">Panel administrativo</Link>}
              </>
            ) : (
              <>
                <Link href="/ingresar" className="rounded-lg px-3 py-3 hover:bg-paper-2">Ingresar</Link>
                <Link href="/registro" className="rounded-lg px-3 py-3 hover:bg-paper-2">Crear cuenta</Link>
              </>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
