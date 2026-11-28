# Plano — Desk Goods · Tienda online demo

> **Proyecto demostrativo de INIMEG ANALYTICS.** Marca, productos, precios, clientes y pedidos son **ficticios**.
> Los pagos funcionan en **modo demo**: no se procesa dinero real y no se recibe ni se guarda ningún dato de tarjeta.

Tienda online completa para una marca ficticia de objetos de escritorio (desk mats, soportes, teclados,
iluminación, organización y cables), con panel administrativo, base de datos PostgreSQL, autenticación
propia y una arquitectura de pagos lista para Mercado Pago o Stripe.

## Funcionalidades

**Tienda**
- Home editorial, catálogo, categorías, búsqueda de texto y filtros (categoría, precio, color, disponibilidad, orden, paginación).
- Ficha de producto con galería (4 vistas por producto), variantes color/opción con **stock por variante**, SKU y JSON-LD.
- Carrito persistente (localStorage) con precios y stock re-validados en el servidor, panel lateral y página de carrito.
- Checkout con validación Zod en cliente y servidor, honeypot, rate limit, envío gratis desde $ 120.000.
- Pago demo (tarjetas de prueba aprobada/rechazada) y página de confirmación con seguimiento del pedido.
- Cuenta de cliente: registro, login, "mis pedidos" y detalle. Quien compra como invitado puede crear su cuenta después y conserva sus pedidos.
- Estados de carga (skeletons + streaming), mensajes de error, toasts, 404 propia, navegación móvil (menú y filtros en hoja inferior).

**Panel administrativo (`/admin`)**
- Dashboard: ventas 30 días vs. 30 previos, pedidos, ticket promedio, por despachar, gráfico de ventas por día (SVG), más vendidos, últimos pedidos, stock bajo.
- Productos: listado con búsqueda, crear / editar / eliminar, variantes e inventario, publicación y destacados.
- Categorías: crear, editar, ordenar y eliminar.
- Pedidos: filtro por estado y búsqueda, detalle con ítems y pagos, cambio de estado (pendiente, pagado, preparando, enviado, entregado, cancelado). Cancelar devuelve el stock.
- Clientes: listado (con cuenta / invitado, total comprado) y ficha con historial.

## Credenciales de demostración

Las crea el seed (no son reales):

| Rol | Email | Contraseña |
|---|---|---|
| Admin | `admin@plano.demo` | `PlanoAdmin2026!` |
| Cliente | `cliente@plano.demo` | `PlanoCliente2026!` |

Tarjetas de prueba del checkout: `4242 4242 4242 4242` (aprobada) · `4000 0000 0000 0002` (rechazada).

## Instalación y uso local

Requisitos: Node.js 22+ y npm. No hace falta instalar PostgreSQL.

```bash
npm install
cp .env.example .env.local      # opcional en desarrollo
npm run dev                      # http://localhost:3002
```

La primera vez se crea una base **PGlite** (PostgreSQL real compilado a WASM) en `./.data/pglite`,
se aplican las migraciones y se cargan los datos ficticios automáticamente.

Producción local:

```bash
AUTH_SECRET="$(openssl rand -base64 48)" npm run build && AUTH_SECRET=... npm start
```

> En producción `AUTH_SECRET` es obligatorio (mín. 32 caracteres): sin él, el login responde con error a propósito.

### Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` / `build` / `start` | Desarrollo, build y servidor de producción (puerto 3002) |
| `npm run lint` / `typecheck` | ESLint y TypeScript estricto |
| `npm run db:generate` | Genera una migración SQL nueva a partir de `src/db/schema.ts` |
| `npm run db:migrate` | Aplica las migraciones a la base configurada |
| `npm run db:seed` | **Reinicia** la base y carga los datos ficticios (detener `npm run dev` antes si usás PGlite) |
| `npm run cf:build` / `cf:preview` / `cf:deploy` | Build y despliegue en Cloudflare Workers (OpenNext) |

## Variables de entorno

Ver `.env.example`. Resumen:

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública (SEO, sitemap, callbacks de pago) |
| `NEXT_PUBLIC_STUDIO_URL` | Web oficial de INIMEG ANALYTICS (franja "Proyecto demostrativo"). Default `http://localhost:3000` |
| `AUTH_SECRET` | Firma de la cookie de sesión. Obligatoria en producción |
| `DATABASE_URL` | Postgres de producción (Neon, Supabase, RDS…). Sin ella se usa PGlite |
| `PGLITE_DIR`, `DATABASE_POOL_MAX` | Opcionales |
| `DB_MIGRATE_ON_START`, `DB_SEED_IF_EMPTY` | `false` para no migrar / no sembrar al iniciar (Workers usa `DB_MIGRATE_ON_START=false`) |
| `PAYMENT_PROVIDER` | `demo` (default) · `mercadopago` · `stripe`. Sin credenciales vuelve a `demo` |
| `MERCADOPAGO_ACCESS_TOKEN`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Credenciales de cada proveedor |

## Arquitectura

```
src/
├── app/
│   ├── (store)/          Tienda: home, catalogo, categoria/[slug], producto/[slug], carrito,
│   │                     checkout, pedido/[token], ingresar, registro, cuenta
│   ├── admin/            Panel: dashboard, productos, categorias, pedidos, clientes
│   ├── actions/          Server Actions (auth, tienda, admin) — validación Zod en servidor
│   ├── api/payments/webhook   Webhook de pagos (Mercado Pago / Stripe)
│   └── sitemap.ts, robots.ts, not-found.tsx, error.tsx
├── components/           store/, admin/, ui/, art/ (ilustraciones SVG generadas por código)
├── db/                   schema.ts (Drizzle), client.ts (PGlite/Postgres), seed.ts, catalog-data.ts
├── lib/                  auth, session (jose), orders (transacciones), payments/, data/ (consultas), validation (Zod)
└── proxy.ts              Chequeo optimista de sesión para /admin y /cuenta
drizzle/                  Migraciones SQL versionadas
```

- **Next.js 16** (App Router, Cache Components + Partial Prefetching), **React 19**, **TypeScript estricto**, **Tailwind CSS 4** con tokens propios.
- **PostgreSQL + Drizzle ORM.** Tablas: `users`, `categories`, `products`, `product_images`, `variants`, `orders`, `order_items`, `payments`. Precios en ARS enteros; `CHECK` de stock ≥ 0.
- **Pedidos transaccionales** (`src/lib/orders.ts`): re-calcula precios en el servidor, bloquea variantes con `SELECT … FOR UPDATE`, descuenta stock con condición `stock >= cantidad`, crea el pedido como *pendiente* y luego cobra. Si el pago se rechaza, el pedido se cancela y el stock vuelve en otra transacción. Los ítems guardan una "foto" (nombre, SKU, precio) aunque el producto se elimine.
- **Autenticación propia**: contraseñas con bcrypt (`bcryptjs`, puro JS), cookie `httpOnly` + `SameSite=Lax` firmada con `jose` (HS256, 7 días), roles `customer` / `admin`. `proxy.ts` hace el chequeo optimista y **cada página y acción admin vuelve a verificar en el servidor** (`requireAdmin()`), consultando la base.
- **Pagos** (`src/lib/payments/`): interfaz `PaymentProvider` con `demo` activo y adaptadores esqueleto documentados para **Mercado Pago** (Checkout Pro, redirección + webhook) y **Stripe** (Checkout Session). En modo demo el navegador valida la tarjeta de prueba y solo envía el escenario ("approve"/"reject"): **ningún dato de tarjeta llega al servidor**.
- **Seguridad**: cabeceras (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS), rate limit en memoria (login, registro, checkout), honeypot, comparación de contraseñas en tiempo similar exista o no el usuario, redirecciones `next` solo internas, escape de `LIKE` en búsquedas.
- **SEO**: metadata por página, Open Graph, `sitemap.xml` dinámico, `robots.txt` (excluye admin/cuenta/checkout), JSON-LD `OnlineStore` y `Product`.
- **Accesibilidad**: HTML semántico, skip link, foco visible, `aria-live` en carrito y toasts, contraste AA, `prefers-reduced-motion`.
- **Imágenes**: ilustraciones vectoriales generadas por código (sin fotos de stock). `product_images.src` acepta `art:<vista>` o una URL real.

## Despliegue

### Cloudflare Workers (destino elegido para INIMEG)

Mismo esquema que la web oficial: `@opennextjs/cloudflare` + `wrangler` (`open-next.config.ts`, `wrangler.jsonc`).

1. Crear una base Postgres administrada (Neon o Supabase; ambas tienen plan gratuito) y copiar su `DATABASE_URL`.
2. Desde tu máquina: `DATABASE_URL=... npm run db:migrate && DATABASE_URL=... npm run db:seed`.
3. Cargar secretos: `npx wrangler secret put DATABASE_URL` y `npx wrangler secret put AUTH_SECRET`.
4. Ajustar `NEXT_PUBLIC_SITE_URL` en `wrangler.jsonc` y ejecutar `npm run cf:deploy`.

Notas:
- En Workers no hay disco: PGlite no se usa y las migraciones no corren al iniciar (`DB_MIGRATE_ON_START=false`).
- Workers no permite compartir una conexión TCP entre requests: la app abre una conexión por request. Para producción conviene activar **Cloudflare Hyperdrive** delante de Postgres (pooling).
- OpenNext todavía no soporta por completo Cache Components, así que `npm run cf:build` compila con `NEXT_CACHE_COMPONENTS=false`. La app funciona igual en ambos modos.
- OpenNext marca como "experimental" el `proxy.ts` en Node; la autorización real no depende de él (se verifica en el servidor en cada página y acción).
- Verificado localmente con `wrangler dev` contra PostgreSQL 16: catálogo, filtros, compra aprobada y rechazada, descuento de stock, login, panel y cambios de estado.

### Vercel

Importar la carpeta como proyecto (Root Directory `portfolio/ecommerce-demo`), definir `AUTH_SECRET` y `DATABASE_URL`.
Sin `DATABASE_URL` la tienda arranca igual con PGlite **en memoria** (los datos se reinician en cada arranque en frío: útil para un demo público, no para producción).

### Node / Docker

`npm run build && npm start` con `AUTH_SECRET` y `DATABASE_URL` (o PGlite en disco con `PGLITE_DIR`).

## Capturas

`documentation/screenshots/ecommerce-demo/` en el monorepo: desktop 1440 px, móvil 390 px y portada 1600×1000.

---

Diseño y desarrollo: **INIMEG ANALYTICS**. Proyecto demostrativo: empresa y contenido ficticios.
