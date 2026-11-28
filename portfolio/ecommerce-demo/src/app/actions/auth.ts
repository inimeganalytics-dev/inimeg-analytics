"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { endSession, startSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { fieldErrors, loginSchema, registerSchema, type FieldErrors } from "@/lib/validation";

export type AuthState = { error?: string; fields?: FieldErrors; values?: Record<string, string> } | undefined;

// Hash ficticio para comparar en tiempo similar cuando el usuario no existe.
let dummyHash: string | undefined;
const getDummyHash = async () => (dummyHash ??= await bcrypt.hash("plano-dummy-password", 10));

function safeNext(next: FormDataEntryValue | null, fallback: string) {
  const value = typeof next === "string" ? next : "";
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export async function loginAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const values = { email: String(formData.get("email") ?? "") };
  if (!(await rateLimit("login", 10, 10 * 60_000))) return { error: "Demasiados intentos. Esperá unos minutos.", values };
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };

  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !user.passwordHash || !ok) return { error: "Email o contraseña incorrectos.", values };

  await startSession({ sub: String(user.id), role: user.role });
  redirect(safeNext(formData.get("next"), user.role === "admin" ? "/admin" : "/cuenta"));
}

export async function registerAction(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(["name", "email", "password", "confirm", "website"].map((k) => [k, String(formData.get(k) ?? "")]));
  const values = { name: raw.name, email: raw.email };
  if (!(await rateLimit("register", 5, 10 * 60_000))) return { error: "Demasiados intentos. Esperá unos minutos.", values };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };

  const db = await getDb();
  const hash = await bcrypt.hash(parsed.data.password, 10);
  const [existing] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
  let userId: number;
  if (existing?.passwordHash) {
    return { fields: { email: "Ya existe una cuenta con este email. Ingresá con tu contraseña." }, values };
  } else if (existing) {
    // Cliente que compró como invitado: se activa su cuenta y conserva sus pedidos.
    await db.update(users).set({ passwordHash: hash, name: parsed.data.name }).where(eq(users.id, existing.id));
    userId = existing.id;
  } else {
    const [created] = await db.insert(users).values({ email: parsed.data.email, name: parsed.data.name, passwordHash: hash }).returning({ id: users.id });
    userId = created.id;
  }
  await startSession({ sub: String(userId), role: "customer" });
  redirect(safeNext(formData.get("next"), "/cuenta?bienvenida=1"));
}

export async function logoutAction() {
  await endSession();
  redirect("/");
}
