# Lumen Propiedades — Portal + CRM inmobiliario (demo 6 de INIMEG ANALYTICS)

Portal de propiedades y CRM interno para **Lumen Propiedades**, una inmobiliaria **ficticia**.
Proyecto demostrativo: empresa, propiedades, asesores y consultas inventados. Las imágenes son
ilustraciones SVG generadas para el demo.

Muestra el servicio de **sitios web con gestión de clientes (CRM)**: la web no termina en un formulario,
cada consulta entra al embudo del equipo comercial y se mide hasta el cierre.

## Qué incluye

| Sección | Qué hace |
|---|---|
| Inicio | Buscador rápido, destacadas, barrios |
| Listado | Filtros por operación, tipo, barrio, precio y ambientes (en la URL, se pueden compartir), orden y vista de mapa |
| Ficha | Galería (fachada, interior, plano), características, ubicación, similares y consulta validada con Zod que crea un lead |
| Favoritos | Guardados del visitante |
| CRM · Embudo | Kanban Nuevo → Contactado → Visita → Oferta → Cerrado/Perdido con arrastrar y soltar; ficha del lead con asesor, actividad y visitas |
| CRM · Propiedades | Visitas web, consultas y conversión por aviso; edición de precio, estado y destacadas |
| CRM · Métricas | Embudo, consultas por origen, tiempo de respuesta y desempeño por asesor |

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4, ruteo por hash.
- **Datos en el navegador**: `src/data/seed.ts` genera 36 propiedades y 34 consultas. Estado en un reducer
  (`src/lib/store.tsx`) persistido en `localStorage`; "Reiniciar demo" lo regenera.
- Mapa e imágenes en SVG propio (`src/components/Art.tsx`, `Cards.tsx`), sin servicios externos.
- En producción: CMS o panel para cargar avisos con fotos, API + PostgreSQL, usuarios por asesor,
  notificaciones por email/WhatsApp al entrar una consulta y publicación en portales vía feed XML.

## Comandos

```bash
npm install
npm run dev          # http://localhost:3006
npm run build && npm run lint
npm run preview      # :3006
npm run screenshots  # con preview corriendo
```

## Despliegue

`wrangler.jsonc` publica `./dist` como archivos estáticos en Cloudflare Workers. Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://lumen-demo.<cuenta>.workers.dev
```

---
Diseño y desarrollo: INIMEG ANALYTICS.
