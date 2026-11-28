"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin", "Dashboard", "M3 13h6V3H3v10Zm0 8h6v-6H3v6Zm8 0h10V11H11v10Zm0-18v6h10V3H11Z"],
  ["/admin/productos", "Productos", "M4 7l8-4 8 4-8 4-8-4Zm0 0v10l8 4m-8-14 8 4m8-4v10l-8 4m0-10v10"],
  ["/admin/categorias", "Categorías", "M4 5h7v6H4V5Zm9 0h7v6h-7V5ZM4 13h7v6H4v-6Zm9 0h7v6h-7v-6Z"],
  ["/admin/pedidos", "Pedidos", "M6 3h12l2 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7l2-4Zm-2 4h16M9 11h6"],
  ["/admin/clientes", "Clientes", "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1m17 0v-1a4 4 0 0 0-3-3.9M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Zm3-3.9a3.5 3.5 0 0 1 0 6.8"],
] as const;

export function AdminNav() {
  return <AdminNavLinks pathname={usePathname()} />;
}

/** Versión sin pathname: se usa como fallback estático mientras se resuelve la ruta. */
export function AdminNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Panel" className="flex gap-1 overflow-x-auto lg:flex-col">
      {LINKS.map(([href, label, d]) => {
        const active = pathname != null && (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2 hover:text-ink"}`}>
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
