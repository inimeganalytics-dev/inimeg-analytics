# Halden — Arquitectura e Ingeniería (demo corporativo)

> **Proyecto demostrativo de INIMEG ANALYTICS.** Halden es una empresa ficticia:
> obras, personas, cifras, testimonio y datos de contacto son inventados. Las imágenes
> son renders SVG generados por código. Nunca presentar como cliente real.

Sitio corporativo para un estudio de arquitectura e ingeniería con sedes en Buenos Aires
y Montevideo. Objetivo: mostrar que INIMEG ANALYTICS construye sitios corporativos de
nivel premium, editoriales y funcionales.

## Páginas

| Ruta | Contenido |
|---|---|
| `/` | Home: hero editorial con obra destacada, cifras, manifiesto, obras, servicios, método, testimonio (ficticio), CTA |
| `/estudio` | Presentación, principios, trayectoria, oficinas |
| `/servicios` | Índice de los 6 servicios |
| `/servicios/[slug]` | Detalle: alcance, etapas, entregables, obras relacionadas, FAQ (JSON-LD `Service` + `FAQPage`) |
| `/proyectos` | Portfolio de 8 obras con filtro por tipología |
| `/proyectos/[slug]` | Ficha técnica, desafío y respuesta, planta, detalle y vista (JSON-LD `CreativeWork`) |
| `/equipo` | Socios y líderes de área con avatares abstractos |
| `/contacto` | Formulario comercial + oficinas |
| 404 | Página personalizada |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image` | SEO técnico |

## Requisitos e instalación

- Node.js 22 LTS y npm.

```bash
npm install
cp .env.example .env.local   # opcional: nada es obligatorio
npm run dev                  # http://localhost:3001
```

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo en el puerto 3001 |
| `npm run build` | Build de producción (páginas prerenderizadas) |
| `npm run start` | Sirve el build en el puerto 3001 |
| `npm run lint` | ESLint (config de Next.js) |
| `npm run typecheck` | TypeScript estricto sin emitir |
| `npm run screenshots` | Capturas 1440px y 390px con Playwright (requiere `npm run start` en otra terminal) |

`npm run screenshots` usa el Playwright instalado en el sistema. Si no lo tiene:
`npm i -D playwright && npx playwright install chromium`.
Variables: `BASE_URL` (por defecto `http://localhost:3001`) y `SCREENSHOT_DIR`
(por defecto `../../documentation/screenshots/corporate-demo`).

## Variables de entorno

Todas opcionales. Ver `.env.example`.

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública: canonical, sitemap, Open Graph, JSON-LD |
| `NEXT_PUBLIC_STUDIO_URL` | Web oficial de INIMEG ANALYTICS (franja demo y footer). Por defecto `http://localhost:3000` |
| `RESEND_API_KEY` + `CONTACT_TO_EMAIL` | Envío real del formulario por email con Resend |
| `CONTACT_FROM_EMAIL` | Remitente verificado en Resend (por defecto `onboarding@resend.dev`, solo pruebas) |
| `CONTACT_WEBHOOK_URL` | Alternativa: POST JSON a Slack, Make, n8n, Google Apps Script… |

## Formulario de contacto

`src/app/api/contact/route.ts` + `src/lib/contact/*`. Sigue `documentation/ARCHITECTURE.md §4`:

1. `RESEND_API_KEY` + `CONTACT_TO_EMAIL` → email (API HTTP de Resend, sin SDK).
2. `CONTACT_WEBHOOK_URL` → POST JSON.
3. Sin nada configurado → **modo local**: guarda cada consulta en `./.data/leads.jsonl`.
   En Cloudflare/Vercel sin credenciales la API responde `503` y la interfaz ofrece un `mailto:`
   con la consulta precargada (los datos del usuario no se pierden).

Protecciones: mismo esquema Zod en cliente y servidor (`schema.ts`), honeypot
(`website`), límite de 5 envíos cada 10 minutos por IP en memoria, límite de 10 KB por
solicitud y de longitud por campo. Errores accesibles: resumen enfocable, `aria-invalid`
y `aria-describedby` por campo.

> El rate limit en memoria alcanza para una instancia. Con varias instancias, usar un
> almacenamiento compartido (p. ej. Upstash Redis).

## Arquitectura

```
src/
├── app/                    App Router: páginas, API, sitemap, robots, OG image, 404
├── components/
│   ├── Render.tsx          Renders arquitectónicos SVG (axonometría, vista, planta, detalle)
│   ├── Header / Footer / DemoRibbon / Logo
│   ├── ProjectsGrid.tsx    Filtro de obras (cliente); las tarjetas se renderizan en servidor
│   ├── ContactForm.tsx     Formulario (cliente)
│   └── Reveal.tsx          Animación de entrada (IntersectionObserver, respeta reduced motion)
├── content/                Contenido ficticio tipado: site, services, projects, team
└── lib/contact/            Esquema Zod, entrega (Resend/webhook/local), rate limit
```

- Sin base de datos ni CMS: el contenido vive en `src/content/*.ts`.
- Next.js 16 con `cacheComponents` y `partialPrefetching`: todas las páginas se
  prerenderizan en el build (las dinámicas vía `generateStaticParams`); solo `/api/contact`
  se ejecuta bajo demanda.
- Diseño: tokens en `src/app/globals.css` (papel `#f2efe8`, tinta `#151513`, acento óxido
  `#a5432a`), tipografías Instrument Serif + Geist + Geist Mono vía `next/font` (autoalojadas).
- Renders: SVG deterministas a partir del slug de cada obra. Sin fotos de stock, sin
  licencias, nítidos en cualquier pantalla y livianos.
- Seguridad: cabeceras en `next.config.ts` (`X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`, `COOP`), sin `X-Powered-By`, sin secretos en el repo.
- Accesibilidad: HTML semántico, skip link, foco visible, contraste AA, navegación por teclado
  del menú móvil (Escape cierra), `prefers-reduced-motion`.

## Despliegue en Cloudflare Workers (destino elegido)

Preparado con OpenNext (`@opennextjs/cloudflare`): `wrangler.jsonc` + `open-next.config.ts`.
Verificado localmente con `npx wrangler dev` (todas las rutas responden; 404 correcto).

1. `npx wrangler login` con la cuenta de Cloudflare.
2. Ajustar en `wrangler.jsonc` las variables `NEXT_PUBLIC_STUDIO_URL` (web oficial) y, si se
   agrega, `NEXT_PUBLIC_SITE_URL`.
3. Envío real del formulario (opcional): `npx wrangler secret put RESEND_API_KEY` y agregar
   `CONTACT_TO_EMAIL` en `vars` (o `CONTACT_WEBHOOK_URL`).
4. `npm run cf:deploy`. Prueba previa en el runtime de Cloudflare: `npm run cf:preview`.

En Workers no hay disco persistente: el modo local (`.data/leads.jsonl`) se desactiva
automáticamente y, sin Resend ni webhook, el formulario ofrece la alternativa por `mailto:`.
`cacheComponents` está desactivado en `next.config.ts` porque OpenNext aún no lo soporta
de forma estable (el sitio es 100 % estático, no se pierde nada).

También funciona en Vercel (Root Directory `portfolio/corporate-demo`).

En un servidor propio: `npm ci && npm run build && npm run start` (puerto 3001).

## Personalizar para un cliente real

Reemplazar `src/content/*`, el logotipo (`components/Logo.tsx`, `app/icon.svg`), los tokens de
color en `globals.css`, y quitar `DemoRibbon` y los avisos de “ficticio”.

---

Diseño y desarrollo: **INIMEG ANALYTICS**.
