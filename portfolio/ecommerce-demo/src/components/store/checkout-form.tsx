"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { checkoutAction } from "@/app/actions/store";
import { ProductArt } from "@/components/art/product-art";
import { useToast } from "@/components/ui/toast";
import { formatPrice, PROVINCES, shippingFor } from "@/lib/format";
import { DEMO_TEST_CARDS, scenarioForCard } from "@/lib/payments/test-cards";
import { fieldErrors, shippingSchema, type FieldErrors } from "@/lib/validation";
import { useCart } from "./cart-context";
import { useCartQuote } from "./use-cart-quote";

type Prefill = { email: string; fullName: string } | null;

function Field({ name, label, error, className = "", children }: { name: string; label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">{label}</label>
      {children}
      {error && <p id={`${name}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function CheckoutForm({ prefill, provider }: { prefill: Prefill; provider: { id: string; label: string } }) {
  const router = useRouter();
  const toast = useToast();
  const { items, clear } = useCart();
  const quote = useCartQuote();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [card, setCard] = useState("");
  const isDemo = provider.id === "demo";

  if (!quote.hydrated) return <div className="skeleton h-96" aria-busy="true" />;
  if (quote.empty) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-line px-6 py-20 text-center">
        <p className="label-mono">No hay nada para pagar</p>
        <p className="mx-auto mt-3 max-w-sm text-ink-2">Tu carrito está vacío.</p>
        <Link href="/catalogo" className="btn btn-primary mt-6">Ir a la tienda</Link>
      </div>
    );
  }
  const blocked = quote.lines.some((l) => l.quote && (!l.quote.available || l.quantity > l.quote.stock));
  const shipping = shippingFor(quote.subtotal);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = shippingSchema.safeParse(data);
    const errs: FieldErrors = parsed.success ? {} : fieldErrors(parsed.error);
    const scenario = isDemo ? scenarioForCard(card) : undefined;
    if (isDemo && !scenario) errs.card = "Usá una de las tarjetas de prueba de abajo. No ingreses datos reales.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await checkoutAction({ ...data, items, demoScenario: scenario ?? undefined });
      if (res.ok) {
        clear();
        if (res.redirectUrl) window.location.href = res.redirectUrl;
        else router.push(`/pedido/${res.token}`);
        return;
      }
      if ("fields" in res && res.fields) setErrors(res.fields);
      setFormError(res.error);
      toast.show(res.error, "error");
    } catch {
      setFormError("Se perdió la conexión. Revisá tu internet e intentá de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  const err = (k: string) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="space-y-10">
        {formError && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">{formError}</div>
        )}
        <section aria-labelledby="contact">
          <h2 id="contact" className="text-xl font-semibold">Contacto</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field name="email" label="Email" error={errors.email} className="sm:col-span-2">
              <input id="email" name="email" type="email" autoComplete="email" defaultValue={prefill?.email} className="field" {...err("email")} />
            </Field>
            <Field name="fullName" label="Nombre y apellido" error={errors.fullName}>
              <input id="fullName" name="fullName" autoComplete="name" defaultValue={prefill?.fullName} className="field" {...err("fullName")} />
            </Field>
            <Field name="phone" label="Teléfono" error={errors.phone}>
              <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+54 11 5555-5555" className="field" {...err("phone")} />
            </Field>
          </div>
          {!prefill && <p className="mt-3 text-sm text-ink-2">¿Ya tenés cuenta? <Link href="/ingresar?next=/checkout" className="font-semibold text-plan hover:underline">Ingresá</Link> para ver tus pedidos después.</p>}
        </section>

        <section aria-labelledby="shipping">
          <h2 id="shipping" className="text-xl font-semibold">Envío</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-6">
            <Field name="address" label="Calle y número" error={errors.address} className="sm:col-span-6">
              <input id="address" name="address" autoComplete="street-address" className="field" {...err("address")} />
            </Field>
            <Field name="city" label="Ciudad" error={errors.city} className="sm:col-span-2">
              <input id="city" name="city" autoComplete="address-level2" className="field" {...err("city")} />
            </Field>
            <Field name="province" label="Provincia" error={errors.province} className="sm:col-span-2">
              <select id="province" name="province" autoComplete="address-level1" defaultValue="" className="field" {...err("province")}>
                <option value="" disabled>Elegí…</option>
                {PROVINCES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field name="postalCode" label="Código postal" error={errors.postalCode} className="sm:col-span-2">
              <input id="postalCode" name="postalCode" autoComplete="postal-code" inputMode="text" className="field" {...err("postalCode")} />
            </Field>
            <Field name="notes" label="Notas para la entrega (opcional)" error={errors.notes} className="sm:col-span-6">
              <textarea id="notes" name="notes" rows={2} maxLength={300} className="field" {...err("notes")} />
            </Field>
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        </section>

        <section aria-labelledby="payment">
          <h2 id="payment" className="text-xl font-semibold">Pago</h2>
          {isDemo ? (
            <div className="mt-4 rounded-[var(--radius-card)] border-2 border-dashed border-plan/40 bg-plan-soft/40 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-plan-dark">
                <span className="rounded-full bg-plan px-2 py-0.5 text-[11px] uppercase tracking-wider text-white">Modo demo</span>
                Pago de prueba: no se procesa dinero real.
              </p>
              <p className="mt-2 text-sm text-ink-2">No ingreses datos reales. El número se valida en tu navegador y nunca se envía ni se guarda: el servidor solo recibe si la prueba es “aprobada” o “rechazada”.</p>
              <Field name="card" label="Número de tarjeta de prueba" error={errors.card} className="mt-4">
                <input id="card" value={card} onChange={(e) => setCard(e.target.value)} inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" className="field font-mono" {...err("card")} />
              </Field>
              <div className="mt-3 flex flex-wrap gap-2">
                {DEMO_TEST_CARDS.map((c) => (
                  <button key={c.number} type="button" onClick={() => setCard(c.number)} className="rounded-full border border-line bg-white px-3 py-1.5 font-mono text-xs hover:border-ink">
                    {c.number} · <span className={c.scenario === "approve" ? "text-ok" : "text-danger"}>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-white p-4 text-sm ring-1 ring-line">Al confirmar te vamos a redirigir a {provider.label} para completar el pago de forma segura.</p>
          )}
        </section>
      </div>

      <aside className="card h-fit p-6 lg:sticky lg:top-32" aria-label="Resumen del pedido">
        <h2 className="text-lg font-semibold">Tu pedido</h2>
        <ul className="mt-4 space-y-3">
          {quote.lines.map(({ variantId, quantity, quote: q }) =>
            q ? (
              <li key={variantId} className="flex items-center gap-3 text-sm">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-paper-2">
                  <ProductArt kind={q.art} color={q.colorHex} className="h-full w-full" title={q.name} />
                  <span className="absolute -right-0 -top-0 grid h-5 min-w-5 place-items-center rounded-bl-lg bg-ink px-1 text-[11px] font-semibold text-paper">{quantity}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{q.name}</span>
                  <span className="block truncate text-ink-2">{q.variant}</span>
                  {(!q.available || quantity > q.stock) && <span className="block text-danger">Stock insuficiente</span>}
                </span>
                <span className="tabular-nums">{formatPrice(q.price * quantity)}</span>
              </li>
            ) : null,
          )}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="tabular-nums">{formatPrice(quote.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-2">Envío</dt><dd className="tabular-nums">{shipping === 0 ? "Gratis" : formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatPrice(quote.subtotal + shipping)}</dd></div>
        </dl>
        <button type="submit" disabled={submitting || blocked || quote.loading} className="btn btn-plan mt-6 h-12 w-full">
          {submitting ? (
            <span className="inline-flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Procesando pago…</span>
          ) : blocked ? "Revisá el stock del carrito" : `Pagar ${formatPrice(quote.subtotal + shipping)}`}
        </button>
        <p className="mt-3 text-center text-xs text-ink-2">Al confirmar aceptás los términos de esta tienda demostrativa.</p>
        <Link href="/carrito" className="mt-2 block text-center text-sm text-ink-2 hover:text-ink">← Volver al carrito</Link>
      </aside>
    </form>
  );
}
