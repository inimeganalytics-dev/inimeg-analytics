# Ríos & Asoc. — Automatización de procesos (demo 7 de INIMEG ANALYTICS)

Plataforma de automatizaciones para **Ríos & Asoc.**, un estudio contable **ficticio**.
Proyecto demostrativo: estudio, clientes, CUIT, comprobantes y movimientos bancarios inventados.
El calendario de vencimientos es simulado.

Muestra el servicio de **automatización de procesos**: tareas repetitivas del estudio convertidas en flujos
que corren solos, con registro de qué se hizo y qué falló.

## Qué incluye

| Sección | Qué hace |
|---|---|
| Panel | Ejecuciones, casos procesados, horas ahorradas estimadas, gráfico diario, tareas generadas, vencimientos de la semana |
| Flujos | 4 flujos (vencimientos, comprobantes, conciliación, alta de clientes); editor visual con pasos configurables, plantillas con variables, agregar/quitar/reordenar y ejecución en vivo |
| Ejecuciones | Registro filtrable; detalle por paso con duración, líneas de log, errores por caso y ejemplo de mensaje |
| Comprobantes | Bandeja de entrada, procesamiento con detección de duplicados e ilegibles, planilla de IVA exportable a CSV |
| Conciliación | Extracto CSV (ejemplo descargable o propio) cruzado contra el libro de bancos |
| Vencimientos | Calendario mensual por obligación y responsable |
| Clientes | Listado con filtros y alta que dispara el flujo, con validación de CUIT |
| Integraciones | Webhook real configurable; correo, WhatsApp, carpetas y planillas simulados |

## Qué es real y qué es simulado

- **Real**: conciliación bancaria (`src/lib/recon.ts`, lectura de CSV con distintos separadores y formatos), validación de CUIT
  por dígito verificador (`src/lib/cuit.ts`) y el paso webhook, que hace un `POST` desde el navegador a la URL configurada
  (usa `text/plain` y `no-cors` para que sirva con webhook.site, n8n, Make o Zapier).
- **Simulado**: envío de emails y WhatsApp, lectura de adjuntos (los datos vienen con cada archivo) y carpetas.

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4, ruteo por hash.
- **Motor de flujos** (`src/lib/engine.ts`): recorre los pasos, pasa los casos de uno a otro, registra cada paso y devuelve
  efectos (tareas, comprobantes, clientes, conciliación) que aplica el reducer.
- **Datos en el navegador**: `src/data/seed.ts` genera 28 clientes, vencimientos de dos meses y 30 días de ejecuciones.
  Estado en `localStorage`; "Reiniciar demo" lo regenera.
- En producción: el motor corre en el servidor (cola de trabajos + cron), con conectores OAuth a Google/Microsoft,
  WhatsApp Business Platform, lectura del QR fiscal y OCR, y base PostgreSQL para el registro.

## Comandos

```bash
npm install
npm run dev          # http://localhost:3007
npm run build && npm run lint
npm run preview      # :3007
npm run screenshots  # con preview corriendo
```

## Despliegue

`wrangler.jsonc` publica `./dist` como archivos estáticos en Cloudflare Workers. Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://rios-demo.<cuenta>.workers.dev
```

---
Diseño y desarrollo: INIMEG ANALYTICS.
