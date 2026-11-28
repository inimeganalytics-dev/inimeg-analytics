# Guía para modificar contenidos

## Web oficial (`main-website`)
**Todo el texto** está en `src/content/es.ts` y `src/content/en.ts`. Son objetos con la misma forma; si agregás un campo en uno y no en el otro, `npm run build` falla y te avisa dónde.

| Quiero cambiar… | Dónde |
|---|---|
| Titular, subtítulo y botones del inicio | `hero` |
| Servicios (textos, problemas, funcionalidades, beneficios) | `services.items[]` — el `slug` define la URL |
| Proyectos del portfolio | `work.items[]` — `demo` apunta a la URL configurada en `.env`; `cover` a la imagen en `public/work/` |
| Pasos del proceso | `process.steps[]` |
| Presentación del fundador | `about` |
| Textos y errores del formulario | `contact.form` |
| Email, WhatsApp, LinkedIn, URLs de demos | variables `NEXT_PUBLIC_*` en `.env.local` / Vercel |

**Agregar un servicio:** sumar un objeto a `services.items` en ambos idiomas con un `slug` nuevo, y un ícono en `serviceIcons` (`src/components/Icons.tsx`). La página `/es/services/<slug>` y el sitemap se generan solos.

**Agregar un proyecto:** sumar un objeto a `work.items` en ambos idiomas, agregar su URL de demo en `src/lib/site.ts` (`site.demos`) y su captura en `public/work/`.

**Cambiar imágenes:** las capturas del portfolio son PNG en `public/work/`. Los logos en `public/brand/` se copian desde `/brand/logo/svg`. El favicon es `src/app/icon.svg`.

**Colores y tipografía:** tokens en `src/app/globals.css` (bloque `@theme`), que reflejan `/brand/tokens.json`.

## Demo corporativa y e-commerce
Ver el README de cada carpeta en `portfolio/`. En el e-commerce los productos, categorías, stock y pedidos se administran desde el panel `/admin`; los datos iniciales salen del script de seed.
