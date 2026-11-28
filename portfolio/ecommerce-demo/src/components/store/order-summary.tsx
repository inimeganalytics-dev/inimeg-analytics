import { formatDateTime, formatPrice, PAYMENT_LABELS, STATUS_LABELS } from "@/lib/format";
import type { getOrderByToken } from "@/lib/data/orders";
import { StatusBadge } from "@/components/ui/status-badge";

type Order = NonNullable<Awaited<ReturnType<typeof getOrderByToken>>>;
const STEPS = ["paid", "preparing", "shipped", "delivered"] as const;

export function OrderSummary({ order }: { order: Order }) {
  const stepIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const payment = order.payments[0];
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5 sm:p-6">
        <div>
          <p className="label-mono">Pedido</p>
          <p className="text-xl font-semibold">{order.number}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      {order.status !== "cancelled" && order.status !== "pending" && (
        <ol className="grid grid-cols-4 gap-2 border-b border-line px-5 py-5 sm:px-6" aria-label="Seguimiento del pedido">
          {STEPS.map((s, i) => (
            <li key={s} className="text-center" aria-current={i === stepIndex ? "step" : undefined}>
              <span className={`mx-auto block h-1.5 rounded-full ${i <= stepIndex ? "bg-plan" : "bg-paper-3"}`} />
              <span className={`mt-2 block text-xs ${i <= stepIndex ? "font-semibold" : "text-ink-3"}`}>{STATUS_LABELS[s]}</span>
            </li>
          ))}
        </ol>
      )}
      <ul className="divide-y divide-line px-5 sm:px-6">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-3 text-sm">
            <span><span className="font-medium">{i.productName}</span> <span className="text-ink-2">· {i.variantLabel} × {i.quantity}</span></span>
            <span className="tabular-nums">{formatPrice(i.unitPrice * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-1.5 border-t border-line p-5 text-sm sm:p-6">
        <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="tabular-nums">{formatPrice(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-ink-2">Envío</dt><dd className="tabular-nums">{order.shipping ? formatPrice(order.shipping) : "Gratis"}</dd></div>
        <div className="flex justify-between pt-2 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(order.total)}</dd></div>
      </dl>
      <div className="grid gap-4 border-t border-line bg-paper/60 p-5 text-sm sm:grid-cols-2 sm:p-6">
        <div>
          <p className="label-mono">Envío a</p>
          <p className="mt-1">{order.fullName}<br />{order.address}<br />{order.city}, {order.province} ({order.postalCode})</p>
        </div>
        <div>
          <p className="label-mono">Pago</p>
          <p className="mt-1">{payment ? <>{PAYMENT_LABELS[payment.status]} · {payment.provider === "demo" ? "Pago de prueba (demo)" : payment.provider}</> : "Sin registrar"}</p>
          <p className="text-ink-2">{formatDateTime(order.createdAt)}</p>
        </div>
      </div>
    </div>
  );
}
