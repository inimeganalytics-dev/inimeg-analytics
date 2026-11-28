import { defineConfig } from "drizzle-kit";

// `npm run db:generate` crea migraciones SQL versionadas en ./drizzle a partir de src/db/schema.ts.
// La app aplica esas migraciones automáticamente al iniciar (src/db/index.ts).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
