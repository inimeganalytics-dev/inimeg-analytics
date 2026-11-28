"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import type { ActionResult } from "@/app/actions/admin";

/** Confirmación en dos pasos (sin diálogos nativos del navegador). */
export function ConfirmButton({ action, label, confirmLabel = "¿Confirmar?", redirectTo, className = "btn btn-ghost btn-sm text-danger" }: { action: () => Promise<ActionResult>; label: string; confirmLabel?: string; redirectTo?: string; className?: string }) {
  const [armed, setArmed] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  if (!armed) return <button type="button" className={className} onClick={() => setArmed(true)}>{label}</button>;
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        className="btn btn-danger btn-sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await action();
            toast.show(res.ok ? res.message ?? "Listo" : res.error, res.ok ? "ok" : "error");
            setArmed(false);
            if (res.ok && redirectTo) router.push(redirectTo);
          })
        }
      >
        {pending ? "…" : confirmLabel}
      </button>
      <button type="button" className="text-sm text-ink-2 hover:text-ink" onClick={() => setArmed(false)}>Cancelar</button>
    </span>
  );
}
