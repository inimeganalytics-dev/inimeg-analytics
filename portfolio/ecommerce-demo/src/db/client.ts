import type { PgliteDatabase } from "drizzle-orm/pglite";
import * as schema from "./schema";
import { seedDatabase } from "./seed";

/**
 * Dos motores, la misma base PostgreSQL:
 *  - DATABASE_URL definido  → Postgres real (Neon, Supabase, RDS…) vía postgres-js.
 *                              Es el modo de producción (Node, Vercel o Cloudflare Workers).
 *  - sin DATABASE_URL        → PGlite (Postgres compilado a WASM) en ./.data/pglite,
 *                              o en memoria si se ejecuta en Vercel sin base configurada.
 * Ambos exponen la misma API de Drizzle; el tipo común es el de PGlite.
 */
export type Database = PgliteDatabase<typeof schema>;

type Options = { migrationsFolder: string; autoSeed: boolean };

const globalForDb = globalThis as unknown as { __planoDb?: Promise<Database> };

/**
 * Cloudflare Workers no permite reutilizar una conexión TCP entre requests distintos:
 * allí se crea un cliente por request (con Hyperdrive el pooling lo hace Cloudflare).
 */
export const isWorkersRuntime = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

// PGlite solo se usa en desarrollo / servidores Node: el nombre del módulo es dinámico para
// que los bundlers (p. ej. el build de Cloudflare Workers) no lo empaqueten.
const PGLITE_MODULES = ["@electric-sql/pglite", "drizzle-orm/pglite", "drizzle-orm/pglite/migrator"] as const;
const load = <T,>(name: string): Promise<T> => import(/* webpackIgnore: true */ /* turbopackIgnore: true */ name);

async function connect(): Promise<{ db: Database; kind: "postgres" | "pglite" }> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const postgres = (await import("postgres")).default;
    const client = postgres(url, {
      max: isWorkersRuntime ? 1 : Number(process.env.DATABASE_POOL_MAX ?? 5),
      prepare: false,
      onnotice: () => {},
    });
    return { db: drizzle(client, { schema }) as unknown as Database, kind: "postgres" };
  }
  const [{ PGlite }, { drizzle }] = await Promise.all([
    load<typeof import("@electric-sql/pglite")>(PGLITE_MODULES[0]),
    load<typeof import("drizzle-orm/pglite")>(PGLITE_MODULES[1]),
  ]);
  const dir = process.env.PGLITE_DIR ?? (process.env.VERCEL ? "memory://" : "./.data/pglite");
  if (!dir.startsWith("memory://")) (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  return { db: drizzle(client, { schema }), kind: "pglite" };
}

export async function runMigrations(db: Database, kind: "postgres" | "pglite", migrationsFolder: string) {
  if (kind === "postgres") {
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    await migrate(db as never, { migrationsFolder });
  } else {
    const { migrate } = await load<typeof import("drizzle-orm/pglite/migrator")>(PGLITE_MODULES[2]);
    await migrate(db, { migrationsFolder });
  }
}

async function init({ migrationsFolder, autoSeed }: Options): Promise<Database> {
  const { db, kind } = await connect();
  // En Workers no hay sistema de archivos para leer ./drizzle: ahí DB_MIGRATE_ON_START=false
  // y las migraciones se aplican con `npm run db:migrate`.
  if (process.env.DB_MIGRATE_ON_START !== "false") await runMigrations(db, kind, migrationsFolder);
  if (autoSeed && process.env.DB_SEED_IF_EMPTY !== "false") {
    const existing = await db.select({ id: schema.users.id }).from(schema.users).limit(1);
    if (existing.length === 0) await seedDatabase(db);
  }
  return db;
}

/** Conexión nueva sin caché global (uso por request en Workers). */
export function createDatabase(options: Options): Promise<Database> {
  return init(options);
}

export function getDatabase(options: Options): Promise<Database> {
  if (!globalForDb.__planoDb) {
    globalForDb.__planoDb = init(options).catch((err) => {
      globalForDb.__planoDb = undefined;
      throw err;
    });
  }
  return globalForDb.__planoDb;
}
