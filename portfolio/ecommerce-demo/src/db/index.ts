import "server-only";
import path from "node:path";
import { cache } from "react";
import { connection } from "next/server";
import { createDatabase, getDatabase, isWorkersRuntime, type Database } from "./client";

export type { Database };

const options = () => ({ migrationsFolder: path.join(process.cwd(), "drizzle"), autoSeed: true });

// En Workers: una conexión por request (memoizada dentro del request con React cache).
const perRequestDb = cache(() => createDatabase(options()));

/**
 * Devuelve la base lista para usar: aplica migraciones pendientes y, si está vacía,
 * carga los datos ficticios de demostración. En Node la conexión se comparte entre
 * requests (y sobrevive al hot-reload en desarrollo).
 */
export async function getDb(): Promise<Database> {
  // Los datos de la tienda son siempre de request-time (stock y precios en vivo):
  // nunca se consultan durante el prerender del build.
  await connection();
  return isWorkersRuntime ? perRequestDb() : getDatabase(options());
}
