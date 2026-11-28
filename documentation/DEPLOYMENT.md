# Despliegue

> Nada de esto se ejecutó todavía: requiere la aprobación de Mariano y sus propias cuentas.

## Decisión: Cloudflare (aprobada por Mariano, 26/11/2026)
Las apps Next.js se despliegan en **Cloudflare Workers** con el adaptador oficial **OpenNext**
(`@opennextjs/cloudflare`). El plan gratuito de Workers permite uso comercial (100.000 requests/día),
a diferencia de Vercel Hobby.

## Costos iniciales estimados
| Servicio | Plan | Costo |
|---|---|---|
| GitHub | Free (repositorio privado) | USD 0 |
| Cloudflare Workers + DNS | Free | USD 0 (Workers Paid: USD 5/mes si se superan los límites) |
| Resend (email del formulario) | Free | USD 0 hasta 3.000 emails/mes |
| Base de datos e-commerce (Neon o Supabase) | Free | USD 0 |
| Dominio | `.com` ≈ USD 10–15/año · `.com.ar` en NIC Argentina | a definir |

## Web oficial en Cloudflare (`main-website`) — ya preparada
Archivos: `wrangler.jsonc` (nombre del worker, variables públicas) y `open-next.config.ts`.
Verificado localmente: `npm run cf:build` y `npx wrangler dev` sirven todas las páginas y la API.

Pasos (requieren la cuenta de Cloudflare de Mariano):
1. `npx wrangler login` (abre el navegador para autorizar).
2. Revisar en `wrangler.jsonc` el `NEXT_PUBLIC_SITE_URL` (dominio final) y las URLs de los demos.
3. Email real del formulario: crear API key en Resend y ejecutar `npx wrangler secret put RESEND_API_KEY`.
4. `npm run cf:deploy`. La web queda en `https://inimeg-main-website.<cuenta>.workers.dev`.
5. Dominio propio: Cloudflare → Workers → el worker → Settings → Domains & Routes → agregar el dominio.

También se puede conectar el repositorio de GitHub en Cloudflare (Workers Builds) con *Root directory*
`main-website`, build command `npx opennextjs-cloudflare build` y deploy command `npx opennextjs-cloudflare deploy`,
para desplegar automáticamente en cada push.

## Demos
- `corporate-demo`: mismo procedimiento que la web oficial (agregar `@opennextjs/cloudflare` + `wrangler.jsonc`).
- `ecommerce-demo`: necesita PostgreSQL accesible desde la nube (Neon o Supabase, plan gratuito) en
  `DATABASE_URL`. Ver su README.

## Alternativa: Docker / VPS
Las tres apps son Node estándar: `npm ci && npm run build && npm run start`.

## Checklist antes de publicar
- [ ] Cuenta de Cloudflare creada por Mariano y `wrangler login` hecho.
- [ ] `NEXT_PUBLIC_SITE_URL` con el dominio final.
- [x] Email público: inimeganalytics@gmail.com (sin WhatsApp por ahora).
- [ ] `RESEND_API_KEY` cargada como secreto y formulario probado.
- [ ] URLs de los demos actualizadas.
- [x] Promesas comerciales confirmadas (48 h, primera reunión sin costo, rangos USD).
