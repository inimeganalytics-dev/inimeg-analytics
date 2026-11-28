import { SignJWT, jwtVerify } from "jose";

// Firma/verificación del token de sesión. Sin dependencias de Node: se usa también en proxy.ts.
export const SESSION_COOKIE = "plano_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

export type SessionPayload = { sub: string; role: "customer" | "admin" };

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production" && !process.env.DEMO_ALLOW_INSECURE_SECRET) {
      throw new Error("AUTH_SECRET debe tener al menos 32 caracteres en producción.");
    }
    return new TextEncoder().encode("plano-dev-only-secret-change-me-0123456789");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (!payload.sub || (payload.role !== "customer" && payload.role !== "admin")) return null;
    return { sub: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}
