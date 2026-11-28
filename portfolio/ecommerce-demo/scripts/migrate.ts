/**
 * Aplica las migraciones SQL de ./drizzle a la base configurada (DATABASE_URL o PGlite local).
 *   npm run db:migrate
 * Necesario antes del primer despliegue en Cloudflare Workers (allí no se migra al iniciar).
 */
import path from "node:path";
import { getDatabase } from "../src/db/client";

async function main() {
  process.env.DB_SEED_IF_EMPTY = "false";
  await getDatabase({ migrationsFolder: path.join(process.cwd(), "drizzle"), autoSeed: false });
  console.log("Migraciones aplicadas.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
