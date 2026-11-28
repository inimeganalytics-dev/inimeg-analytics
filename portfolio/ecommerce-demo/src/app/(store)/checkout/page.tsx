import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/store/checkout-form";
import { getCurrentUser } from "@/lib/auth";
import { getPaymentProvider } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

async function CheckoutLoader() {
  const user = await getCurrentUser();
  const provider = getPaymentProvider();
  return (
    <CheckoutForm
      prefill={user ? { email: user.email, fullName: user.name.replace(/\s*\(demo\)$/, "") } : null}
      provider={{ id: provider.id, label: provider.label }}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="label-mono">Paso 2 de 3</p>
      <h1 className="mb-8 mt-2 text-4xl font-semibold tracking-tight">Finalizar compra</h1>
      <Suspense fallback={<div className="skeleton h-96" aria-busy="true" />}>
        <CheckoutLoader />
      </Suspense>
    </div>
  );
}
