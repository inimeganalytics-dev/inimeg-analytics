import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// Cache Components + Partial Prefetching (modelo por defecto de Next 16) en Node/Vercel.
// OpenNext para Cloudflare todavía no los soporta por completo: el build de Workers
// (`npm run cf:build`) los desactiva con NEXT_CACHE_COMPONENTS=false. La app funciona igual
// en ambos modos porque todo dato de request-time está detrás de <Suspense> / connection().
const cacheComponents = process.env.NEXT_CACHE_COMPONENTS !== "false";

const nextConfig: NextConfig = {
  cacheComponents,
  partialPrefetching: cacheComponents,
  poweredByHeader: false,
  // PGlite (Postgres en WASM) y postgres-js se cargan desde node_modules, sin empaquetar.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  // Las migraciones SQL se aplican al iniciar: incluirlas en el bundle de despliegue.
  outputFileTracingIncludes: { "/**": ["./drizzle/**/*", "./node_modules/@electric-sql/pglite/**/*"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
