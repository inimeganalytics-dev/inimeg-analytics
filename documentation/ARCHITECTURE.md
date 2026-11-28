# INIMEG ANALYTICS — Arquitectura y decisiones técnicas

Documento vivo. Fase 1 (investigación) y Fase 2 (arquitectura) del master brief.

## 1. Estructura del monorepo

```
inimeg-analytics/
├── brand/                     Identidad visual: logos SVG, tokens, manual de marca (HTML)
├── main-website/              Web oficial INIMEG ANALYTICS (Next.js, ES/EN)        → puerto 3000
├── portfolio/
│   ├── corporate-demo/        Demo 1: sitio corporativo de una firma ficticia       → puerto 3001
│   └── ecommerce-demo/        Demo 2: tienda online completa + panel admin          → puerto 3002
└── documentation/             Arquitectura, despliegue, guía de contenidos, capturas
```

**Un repositorio, tres aplicaciones independientes.** Cada app tiene su propio
`package.json`, lockfile, `.env.example`, README y base de datos. No hay
dependencias compartidas en tiempo de ejecución: se puede desplegar, versionar o
extraer cada carpeta a su propio repositorio sin tocar las otras.

Por qué un solo repositorio (y no tres) en esta etapa:

- Un solo fundador, un solo flujo de trabajo: menos overhead de PRs, issues y CI.
- La marca (tokens, logos) vive junto a los productos que la usan.
- Vercel permite crear un proyecto por carpeta (`Root Directory`), así que el despliegue
  sigue siendo independiente.
- Cuándo separar: si un demo se convierte en producto (p. ej. el e-commerce como SaaS)
  o si un cliente necesita acceso solo a su código.

No se usa un gestor de workspaces (Turborepo/pnpm workspaces) a propósito: las tres apps
no comparten código ejecutable y un workspace agregaría acoplamiento sin beneficio.

## 2. Stack elegido y justificación

| Capa | Elección | Por qué |
|---|---|---|
| Framework | **Next.js 16 (App Router) + React 19 + TypeScript** | SSR/SSG para SEO, rutas API en el mismo proyecto, despliegue nativo en Vercel y también en Docker/Node. Estándar de mercado: facilita mantenimiento y contratar ayuda. |
| Estilos | **Tailwind CSS 4** con tokens propios | Sistema de diseño en variables CSS, sin dependencias de UI genéricas (nada de plantillas). |
| Formularios | **Zod** | Mismo esquema de validación en cliente y servidor. |
| i18n (web oficial) | Rutas `/es` y `/en` + diccionarios tipados | Sin librería externa: SEO por idioma (`hreflang`, metadata, sitemap) con control total. |
| Email (contacto) | **Resend** (opcional) / webhook / fallback local | Gratis hasta 3.000 emails/mes. Sin credenciales el formulario sigue funcionando (ver §4). |
| Base de datos e-commerce | **PostgreSQL** vía **Drizzle ORM** | SQL estándar, migraciones versionadas, tipos generados. En local usa **PGlite** (Postgres real compilado a WASM, cero instalación); en producción, cualquier Postgres (Supabase, Neon, RDS) cambiando `DATABASE_URL`. |
| Auth e-commerce | Sesiones propias: contraseñas con **bcrypt**, cookie `httpOnly` firmada con **jose** (JWT HS256), roles `customer`/`admin` | Sin costo ni vendor lock-in; fácil de reemplazar por Supabase Auth si se migra. |
| Pagos | Interfaz `PaymentProvider` con proveedor `demo` activo y adaptadores documentados para **Mercado Pago** (Argentina) y **Stripe** (internacional) | No se procesa dinero real ni se guardan datos de tarjeta. |
| Imágenes | SVG generados por código para los demos + `next/image` | Sin problemas de licencias, livianos, nítidos en cualquier pantalla. |
| Infraestructura | GitHub + Cloudflare Workers (OpenNext) + Cloudflare DNS | Costo inicial cero y uso comercial permitido en el plan gratuito. Ver `DEPLOYMENT.md`. |

Descartado a propósito: CMS headless (agrega costo y complejidad antes de tener
volumen de contenido), librerías de componentes (look genérico), Redux (el estado
global se limita al carrito → React Context + localStorage).

## 3. Datos independientes

- `main-website`: sin base de datos. Contenido en `src/content/*` (tipado, bilingüe).
- `corporate-demo`: sin base de datos. Contenido ficticio en `src/content/*`.
- `ecommerce-demo`: base propia (`./.data/pglite` en local o `DATABASE_URL`), con
  script `db:seed` que carga solo datos ficticios. Nunca comparte base con otro proyecto.

## 4. Formularios de contacto: estrategia de entrega

Proveedor elegido por variables de entorno, en este orden:

1. `RESEND_API_KEY` + `CONTACT_TO_EMAIL` → envío real por email.
2. `CONTACT_WEBHOOK_URL` → POST JSON (sirve para Slack, Make, n8n, Google Apps Script).
3. Ninguno → **modo local**: la consulta se valida y se guarda en `./.data/leads.jsonl`
   (solo en desarrollo/servidor propio). En Vercel sin credenciales, la API responde
   `503` y la interfaz ofrece el enlace `mailto:` / WhatsApp con el mensaje precargado.

Todas las rutas tienen: validación Zod en servidor, honeypot anti-bots, límite de
frecuencia por IP en memoria y límites de longitud.

## 5. Convenciones comunes

- Node 22 LTS, npm. Comandos: `npm run dev | build | start | lint | typecheck`.
- Cada demo muestra una franja visible: "Proyecto demostrativo desarrollado por
  INIMEG ANALYTICS — empresa y contenido ficticios".
- Accesibilidad: HTML semántico, foco visible, contraste AA, `prefers-reduced-motion`.
- SEO: metadata por página, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD.
- Seguridad: cabeceras (`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`,
  `X-Content-Type-Options`), sin secretos en el repo, `.env.example` en cada app.
