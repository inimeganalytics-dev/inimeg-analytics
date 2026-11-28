import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/auth";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireUser } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/data/orders";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

async function Account({ searchParams }: { searchParams: PageProps<"/cuenta">["searchParams"] }) {
  const [user, sp] = await Promise.all([requireUser("/cuenta"), searchParams]);
  const orders = await getOrdersForUser(user.id);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono">Mi cuenta</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Hola, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-ink-2">{user.email}</p>
        </div>
        <div className="flex gap-2">
          {user.role === "admin" && <Link href="/admin" className="btn btn-plan btn-sm">Panel admin</Link>}
          <form action={logoutAction}><button className="btn btn-ghost btn-sm">Cerrar sesión</button></form>
        </div>
      </div>
      {sp.bienvenida && <p className="mt-6 rounded-xl bg-ok-soft px-4 py-3 text-sm text-ok">¡Tu cuenta está lista! Desde acá vas a poder seguir tus pedidos.</p>}
      {sp.aviso === "sin-permiso" && <p className="mt-6 rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">Tu cuenta no tiene permisos de administrador.</p>}
      <h2 className="mb-4 mt-12 text-xl font-semibold">Mis pedidos</h2>
      {orders.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-line px-6 py-12 text-center">
          <p className="text-ink-2">Todavía no hiciste ningún pedido.</p>
          <Link href="/catalogo" className="btn btn-primary mt-5">Ir a la tienda</Link>
        </div>
      ) : (
        <ul className="card divide-y divide-line">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/cuenta/pedidos/${o.number}`} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 transition hover:bg-paper/60">
                <span className="font-semibold">{o.number}</span>
                <span className="text-sm text-ink-2">{formatDate(o.createdAt)}</span>
                <span className="text-sm text-ink-2">{o.items.reduce((s, i) => s + i.quantity, 0)} productos</span>
                <span className="ml-auto flex items-center gap-4">
                  <StatusBadge status={o.status} />
                  <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function AccountPage({ searchParams }: PageProps<"/cuenta">) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="space-y-4" aria-busy="true"><div className="skeleton h-12 w-64" /><div className="skeleton h-64" /></div>}>
        <Account searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
