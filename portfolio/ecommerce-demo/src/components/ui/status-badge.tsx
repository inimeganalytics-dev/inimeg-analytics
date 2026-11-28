import { STATUS_LABELS } from "@/lib/format";
import type { OrderStatus } from "@/db/schema";

const TONES: Record<OrderStatus, string> = {
  pending: "bg-warn-soft text-warn",
  paid: "bg-plan-soft text-plan-dark",
  preparing: "bg-paper-3 text-ink",
  shipped: "bg-[#e3ecf7] text-[#24507f]",
  delivered: "bg-ok-soft text-ok",
  cancelled: "bg-danger-soft text-danger",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[status]}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{STATUS_LABELS[status]}</span>;
}
