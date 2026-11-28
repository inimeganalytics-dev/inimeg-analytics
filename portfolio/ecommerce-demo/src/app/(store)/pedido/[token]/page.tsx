import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderSummary } from "@/components/store/order-summary";
import { getOrderByToken } from "@/lib/data/orders";

export const metadata: Metadata = { title: "Confirmación de compra", robots: { index: false, follow: false } };

async function Confirmation({ params }: { params: PageProps<"/pedido/[token]">["params"] }) {
  const { token } = await params;
  const order = await getOrderByToken(token);
  if (!order) notFound();
  const ok = order.status !== "cancelled" && order.status !== "pending";
  return (
    <>
      <div className="mb-8 text-center">
        <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-2xl ${ok ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"}`} aria-hidden>{ok ? "✓" : "…"}</div>
        <p className="label-mono mt-5">Paso 3 de 3</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{ok ? "¡Gracias por tu compra!" : order.status === "pending" ? "Estamos esperando la confirmación del pago" : "Este pedido fue cancelado"}</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-2">
          {ok ? <>Te enviamos el detalle a <strong className="text-ink">{order.email}</strong> (simulado: esta es una tienda demo y no se envían correos).</> : "Si ya pagaste, la confirmación puede tardar unos minutos."}
        </p>
      </div>
      <OrderSummary order={order} />
      <p className="mt-4 rounded-xl bg-plan-soft/60 px-4 py-3 text-center text-sm text-plan-dark">Compra de demostración: no se cobró dinero real ni se guardaron datos de tarjeta.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/catalogo" className="btn btn-primary">Seguir comprando</Link>
        <Link href="/cuenta" className="btn btn-ghost">Ver mis pedidos</Link>
      </div>
    </>
  );
}

export default function OrderPage({ params }: PageProps<"/pedido/[token]">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="space-y-4" aria-busy="true"><div className="skeleton mx-auto h-16 w-16 rounded-full" /><div className="skeleton mx-auto h-10 w-80" /><div className="skeleton h-80" /></div>}>
        <Confirmation params={params} />
      </Suspense>
    </div>
  );
}
