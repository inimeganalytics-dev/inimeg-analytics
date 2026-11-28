/**
 * Reinicia la base y carga los datos ficticios.
 *   npm run db:seed
 * Detené el servidor de desarrollo antes de ejecutarlo si usás PGlite (un solo proceso por carpeta).
 */
import path from "node:path";
import { sql } from "drizzle-orm";
import { getDatabase } from "../src/db/client";
import { seedDatabase, DEMO_ADMIN, DEMO_CUSTOMER } from "../src/db/seed";

async function main() {
  const db = await getDatabase({ migrationsFolder: path.join(process.cwd(), "drizzle"), autoSeed: false });
  await db.execute(sql`TRUNCATE payments, order_items, orders, variants, product_images, products, categories, users RESTART IDENTITY CASCADE`);
  await seedDatabase(db);
  console.log("Base reiniciada con datos de demostración.");
  console.log(`  Admin:   ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}`);
  console.log(`  Cliente: ${DEMO_CUSTOMER.email} / ${DEMO_CUSTOMER.password}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
