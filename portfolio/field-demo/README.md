# Frío Sur — Servicio técnico con app offline (demo 9 de INIMEG ANALYTICS)

Sistema de órdenes de servicio para **Frío Sur**, una empresa **ficticia** de climatización y refrigeración.
Proyecto demostrativo: empresa, técnicos, clientes, direcciones y precios inventados.

Muestra el servicio de **software a medida para equipos en la calle**: la oficina despacha, el técnico trabaja
desde el teléfono aunque no tenga señal y el cliente firma en pantalla.

## Qué incluye

| Sección | Qué hace |
|---|---|
| Despacho | Indicadores del día, agenda por técnico (hoy, mañana y pasado) con la hora actual, órdenes por asignar con técnico sugerido por zona, alta de órdenes |
| Órdenes | Listado filtrable; ficha con equipo, checklist, diagnóstico, materiales, fotos, firma, historial del equipo y registro |
| App del técnico | Agenda del día, salir / iniciar / reprogramar, checklist por tipo de trabajo, materiales, fotos, firma y cierre; indicador de conexión y cambios pendientes |
| Informe | Informe de servicio imprimible con totales y firma, “Guardar como PDF” desde el navegador |

## Funcionamiento sin conexión

- `public/sw.js` es un service worker que guarda la app al primer uso: con el teléfono sin red la app abre igual
  (probado con Playwright cortando la red y recargando).
- `public/manifest.webmanifest` + íconos permiten instalarla en la pantalla de inicio.
- Los cambios del técnico se guardan en el dispositivo (`localStorage`); si no hay conexión quedan como pendientes
  y se marcan ⏳ en el despacho. Al volver la red se sincronizan solos. El interruptor “Simular sin conexión” permite verlo sin cortar el wifi.
- En esta demo la oficina y el técnico comparten el mismo navegador; en producción la sincronización va contra una API
  (cola de cambios con reintentos, IndexedDB para fotos y resolución de conflictos).

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4, ruteo por hash.
- Estado en un reducer (`src/lib/store.tsx`) con `pending` para los cambios sin sincronizar; datos generados en `src/data/seed.ts`.
- Firma con `<canvas>` y eventos de puntero (`src/components/ui.tsx`); fotos reducidas a 640 px en JPEG antes de guardarlas.
- El service worker solo se registra en el build de producción.

## Comandos

```bash
npm install
npm run dev          # http://localhost:3009 (sin service worker)
npm run build && npm run lint
npm run preview      # :3009, con service worker
npm run screenshots  # con preview corriendo
```

## Despliegue

`wrangler.jsonc` publica `./dist` como archivos estáticos en Cloudflare Workers (`_headers` evita cachear `sw.js`). Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://friosur-demo.<cuenta>.workers.dev
```

---
Diseño y desarrollo: INIMEG ANALYTICS.
