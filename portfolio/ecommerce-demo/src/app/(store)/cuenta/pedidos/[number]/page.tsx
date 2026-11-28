import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderSummary } from "@/components/store/order-summary";
import { requireUser } from "@/lib/auth";
import { getOrdersForUser, getOrderByToken } from "@/lib/data/orders";

export const metadata: Metadata = { title: "Detalle del pedido", robots: { index: false } };

async function Detail({ params }: { params: PageProps<"/cuenta/pedidos/[number]">["params"] }) {
  const { number } = await params;
  const user = await requireUser(`/cuenta/pedidos/${number}`);
  const own = (await getOrdersForUser(user.id)).find((o) => o.number === number);
  if (!own) notFound(); // solo pedidos del propio usuario
  const order = await getOrderByToken(own.publicToken);
  if (!order) notFound();
  return <OrderSummary order={order} />;
}

export default function OrderDetailPage({ params }: PageProps<"/cuenta/pedidos/[number]">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Link href="/cuenta" className="text-sm text-ink-2 hover:text-ink">← Mis pedidos</Link>
      <div className="mt-4">
        <Suspense fallback={<div className="skeleton h-96" />}>
          <Detail params={params} />
        </Suspense>
      </div>
    </div>
  );
}
