"use client";

import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/app/actions/admin";
import { useToast } from "@/components/ui/toast";
import { STATUS_LABELS } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/validation";

export function OrderStatusControl({ orderId, status }: { orderId: number; status: keyof typeof STATUS_LABELS }) {
  const [value, setValue] = useState(status);
  const [pending, start] = useTransition();
  const toast = useToast();
  const locked = status === "cancelled";
  return (
    <div className="space-y-3">
      <label className="field-label" htmlFor="status">Estado del pedido</label>
      <select id="status" className="field" value={value} disabled={locked || pending} onChange={(e) => setValue(e.target.value as typeof value)}>
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
      </select>
      {value === "cancelled" && !locked && <p className="text-xs text-warn">Cancelar devuelve el stock de todos los ítems y registra el reintegro (demo).</p>}
      {locked ? (
        <p className="text-xs text-ink-2">Pedido cancelado: el stock ya fue devuelto y no puede reactivarse.</p>
      ) : (
        <button
          type="button"
          className={`btn w-full ${value === "cancelled" ? "btn-danger" : "btn-primary"}`}
          disabled={pending || value === status}
          onClick={() =>
            start(async () => {
              const res = await updateOrderStatusAction(orderId, value);
              toast.show(res.ok ? res.message ?? "Actualizado" : res.error, res.ok ? "ok" : "error");
              if (!res.ok) setValue(status);
            })
          }
        >
          {pending ? "Actualizando…" : value === "cancelled" ? "Cancelar pedido" : "Actualizar estado"}
        </button>
      )}
    </div>
  );
}
