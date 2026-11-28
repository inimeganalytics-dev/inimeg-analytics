# Briefs técnicos de los proyectos demostrativos

Ambos demos siguen `documentation/ARCHITECTURE.md`. Son proyectos ficticios y deben
decirlo claramente. Nunca presentar como clientes reales.

## Reglas comunes

- Next.js 16 App Router + React 19 + TypeScript estricto + Tailwind CSS 4 + Zod. npm.
- Desarrollar en un disco local (no en `/mnt/project-files`, es un montaje de red) y
  copiar el código fuente terminado SIN `node_modules`, `.next` ni `.data` a
  `/mnt/project-files/inimeg-analytics/portfolio/<demo>/`.
- Franja superior fija y discreta en todas las páginas:
  ES: "Proyecto demostrativo de INIMEG ANALYTICS · Empresa y contenido ficticios" con
  enlace a la web oficial (variable `NEXT_PUBLIC_STUDIO_URL`, por defecto `http://localhost:3000`).
- Footer: "Diseño y desarrollo: INIMEG ANALYTICS".
- Sin fotos de stock de personas reales ni obras reales: ilustraciones/renders SVG
  generados por código, coherentes con la marca del demo.
- Accesibilidad AA, mobile first, `prefers-reduced-motion`, metadata + OG + sitemap +
  robots + JSON-LD, cabeceras de seguridad en `next.config.ts`.
- Formularios: Zod cliente+servidor, honeypot, rate limit en memoria, estrategia de
  entrega de ARCHITECTURE.md §4 (Resend → webhook → `.data/leads.jsonl`).
- `npm run build` y `npm run lint` sin errores antes de entregar.
- Entregables por demo: README (instalación, configuración, variables, comandos,
  despliegue en Vercel, arquitectura), `.env.example`, capturas desktop (1440px) y
  móvil (390px) en `documentation/screenshots/<demo>/` (PNG, Playwright),
  y un archivo `portfolio-card.json` con: name, category_es, category_en,
  description_es, description_en, tech[], features_es[], features_en[], cover (ruta a
  captura), demo_url_local.

## Demo 1 — `portfolio/corporate-demo` (puerto 3001)

Firma ficticia: **Halden — Arquitectura e Ingeniería** (Buenos Aires / Montevideo).
Sitio en español. Debe parecer un estudio de arquitectura premium, editorial, no plantilla.

Páginas: Home · Estudio (presentación) · Servicios (índice) · `/servicios/[slug]`
(detalle de cada servicio, mínimo 4) · Proyectos (portfolio de obras ficticias con
filtro por tipología) · `/proyectos/[slug]` · Equipo (personas ficticias, avatares
abstractos/iniciales, no fotos) · Contacto con formulario comercial (nombre, empresa,
email, teléfono opcional, tipo de proyecto, superficie/presupuesto opcional, mensaje)
· 404 personalizada. SEO técnico y rendimiento (Lighthouse ≥ 90 objetivo).

## Demo 2 — `portfolio/ecommerce-demo` (puerto 3002)

Marca ficticia: **Plano — Desk Goods** (objetos y accesorios para el escritorio:
desk mats, soportes, teclados, iluminación, organización, cables). Moneda ARS.

Frontend: Home · Catálogo · Categorías · Búsqueda · Filtros (categoría, precio,
color, disponibilidad, orden) · Ficha de producto con galería y variantes (color /
tamaño con stock por variante) · Carrito (persistente) · Checkout (datos de envío,
validación) · Confirmación de compra · Cuenta del cliente (registro, login, mis pedidos).

Backend: PostgreSQL con Drizzle (PGlite en local, `DATABASE_URL` en producción),
migraciones + seed ficticio. Tablas: users, categories, products, product_images,
variants (stock), orders, order_items, payments. Auth propia (bcrypt + cookie
httpOnly firmada con jose), roles customer/admin, protección de rutas admin en
servidor. Stock descontado transaccionalmente al confirmar pedido.

Pagos: interfaz `PaymentProvider`; proveedor `demo` activo (aprobación/rechazo de
prueba con tarjetas de prueba documentadas, sin guardar datos de tarjeta, solo
últimos 4 no; no guardar nada de la tarjeta); adaptadores esqueleto documentados para
Mercado Pago y Stripe activables por variable de entorno.

Admin `/admin`: dashboard con indicadores (ventas, pedidos, ticket promedio, stock
bajo, gráfico de ventas por día) · CRUD de productos (con variantes y stock) ·
categorías · pedidos (ver detalle, cambiar estado: pendiente, pagado, preparando,
enviado, entregado, cancelado) · clientes (listado y detalle con sus pedidos).
Credenciales de demo documentadas en el README (generadas por el seed, no reales).

## Ampliación a 10 proyectos (28/11/2026)

Plan: https://claude.ai/artifact/TMyHFJa4kGXVZchBfg55i7. Los demos 3 a 10 son **SPAs estáticas**
(Vite + React 19 + TypeScript + Tailwind CSS 4) con datos ficticios generados o guardados en el navegador,
publicadas como *static assets* de Cloudflare Workers (sin consumo de CPU, a diferencia de Plano).
Mismas reglas comunes: franja de demo, pie "Diseño y desarrollo", accesibilidad AA, mobile first,
build + lint sin errores, README, `portfolio-card.json` y capturas.

| Puerto | Carpeta | Demo | Servicio |
|---|---|---|---|
| 3003 | `portfolio/dashboard-demo` | Mesa — tablero de ventas gastronómico | Dashboards y analítica |
| 3004 | `portfolio/booking-demo` | Alba — turnos de clínica odontológica | Turnos y reservas |
| 3005 | `portfolio/erp-demo` | Norte Insumos — stock y facturación | Gestión / inventario |
| 3006 | `portfolio/realestate-demo` | Lumen Propiedades — portal + CRM | Web + CRM / inmobiliarias |
| 3006 | (pendiente) | Lumen Propiedades — portal + CRM | Web comercial + CRM |
| 3007 | (pendiente) | Ríos & Asoc. — automatización | Automatización e integraciones |
| 3008 | (pendiente) | Pulso — SaaS para gimnasios | SaaS |
| 3009 | (pendiente) | Frío Sur — servicio técnico (PWA) | Software a medida |
| 3010 | (pendiente) | Metalúrgica Ferro — del Excel al sistema | Modernización |
