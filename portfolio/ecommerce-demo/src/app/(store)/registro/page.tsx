import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/store/auth-forms";
import { AuthShell } from "@/components/store/auth-shell";

export const metadata: Metadata = { title: "Crear cuenta", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell eyebrow="Cuenta nueva" title="Creá tu cuenta">
      <Suspense fallback={<div className="skeleton h-96" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
