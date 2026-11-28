// Configuración para desplegar en Cloudflare Workers con OpenNext.
// El sitio es casi todo estático (SSG), así que la caché incremental se sirve desde los assets
// estáticos: no requiere R2 ni KV (sin costo extra).
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
