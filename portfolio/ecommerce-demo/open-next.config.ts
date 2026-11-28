// Despliegue en Cloudflare Workers con OpenNext (mismo esquema que la web oficial).
// La tienda es dinámica (stock y precios en vivo), así que no necesita caché incremental en R2/KV.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
