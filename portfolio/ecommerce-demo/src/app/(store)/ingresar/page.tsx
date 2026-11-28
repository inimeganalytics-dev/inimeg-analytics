import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/store/auth-forms";
import { AuthShell } from "@/components/store/auth-shell";
import { DEMO_ADMIN, DEMO_CUSTOMER } from "@/db/seed";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Cuenta"
      title="Ingresá a Plano"
      aside={
        <div className="mt-8 rounded-xl border border-dashed border-line p-4 text-sm">
          <p className="label-mono">Credenciales de demostración</p>
          <dl className="mt-2 space-y-1 font-mono text-xs">
            <div><dt className="inline text-ink-2">Admin: </dt><dd className="inline">{DEMO_ADMIN.email} · {DEMO_ADMIN.password}</dd></div>
            <div><dt className="inline text-ink-2">Cliente: </dt><dd className="inline">{DEMO_CUSTOMER.email} · {DEMO_CUSTOMER.password}</dd></div>
          </dl>
        </div>
      }
    >
      <Suspense fallback={<div className="skeleton h-72" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
