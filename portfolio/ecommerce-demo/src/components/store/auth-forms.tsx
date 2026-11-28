"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, registerAction, type AuthState } from "@/app/actions/auth";

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="btn btn-primary h-12 w-full">
      {pending ? <span className="inline-flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" />Un momento…</span> : children}
    </button>
  );
}

function FieldError({ state, name }: { state: AuthState; name: string }) {
  const msg = state?.fields?.[name];
  return msg ? <p id={`${name}-error`} className="field-error" role="alert">{msg}</p> : null;
}
const inv = (state: AuthState, name: string) => ({ "aria-invalid": state?.fields?.[name] ? true : undefined, "aria-describedby": state?.fields?.[name] ? `${name}-error` : undefined });

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {state?.error && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>}
      {next.startsWith("/admin") && !state?.error && <p className="rounded-xl bg-plan-soft px-4 py-3 text-sm text-plan-dark">El panel requiere una cuenta de administrador.</p>}
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.values?.email} className="field" {...inv(state, "email")} />
        <FieldError state={state} name="email" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" {...inv(state, "password")} />
        <FieldError state={state} name="password" />
      </div>
      <Submit pending={pending}>Ingresar</Submit>
      <p className="text-center text-sm text-ink-2">
        ¿No tenés cuenta? <Link href={`/registro${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-plan hover:underline">Creala en un minuto</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const [state, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state?.error && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">{state.error}</p>}
      <div>
        <label htmlFor="name" className="field-label">Nombre y apellido</label>
        <input id="name" name="name" autoComplete="name" required defaultValue={state?.values?.name} className="field" {...inv(state, "name")} />
        <FieldError state={state} name="name" />
      </div>
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.values?.email} className="field" {...inv(state, "email")} />
        <FieldError state={state} name="email" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className="field-label">Contraseña</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="field" {...inv(state, "password")} />
          <FieldError state={state} name="password" />
        </div>
        <div>
          <label htmlFor="confirm" className="field-label">Repetila</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className="field" {...inv(state, "confirm")} />
          <FieldError state={state} name="confirm" />
        </div>
      </div>
      <p className="text-xs text-ink-2">Mínimo 8 caracteres, con letras y números. Si ya compraste como invitado con este email, tus pedidos se suman a la cuenta.</p>
      <Submit pending={pending}>Crear cuenta</Submit>
      <p className="text-center text-sm text-ink-2">
        ¿Ya tenés cuenta? <Link href={`/ingresar${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-plan hover:underline">Ingresá</Link>
      </p>
    </form>
  );
}
