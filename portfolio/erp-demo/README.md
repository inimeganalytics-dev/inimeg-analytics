# Norte Insumos — Gestión comercial (demo 5 de INIMEG ANALYTICS)

Sistema de gestión para **Norte Insumos**, una distribuidora **ficticia** de insumos para construcción
e industria con dos depósitos. Proyecto demostrativo: empresa, clientes, proveedores y comprobantes
inventados. **Los comprobantes no tienen validez fiscal y el CAE es simulado.**

Muestra el servicio de **sistemas de gestión, inventario, ventas y facturación** para comercios,
distribuidoras y PyMEs que hoy trabajan con planillas.

## Qué incluye

| Sección | Qué hace |
|---|---|
| Panel | Ventas 30 días vs. anteriores, margen bruto, cuentas a cobrar y vencido, stock valorizado, gráfico diario, productos a reponer, deudores, mejores clientes |
| Ventas y facturación | Presupuestos, pedidos, remitos, facturas y cobros; alta de presupuesto con búsqueda o lector de código de barras; avance del circuito con control de stock por depósito; factura A/B imprimible |
| Stock | Stock por depósito, mínimo, costo y precio; filtros; ficha con transferencias, ajustes y movimientos |
| Cuentas corrientes | Saldo, vencido (aplicación FIFO de cobros), uso del límite de crédito, registro de cobros, libro mayor |
| Compras | Sugerencia por proveedor (llevar a 2× el mínimo descontando lo pedido), órdenes de compra y recepción que suma stock y actualiza costo |

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4.
- **Datos en el navegador**: `src/data/seed.ts` genera 60 días de operaciones con la cadena completa de
  comprobantes. Estado en un reducer (`src/lib/store.tsx`) persistido en `localStorage`; "Reiniciar demo" lo regenera.
- **Reglas de negocio** en `src/lib/logic.ts` (cuentas corrientes, control de stock) y en el reducer
  (numeración por tipo y letra, descuento de stock en el remito, recepción de compras).
- Lector de códigos con la API `BarcodeDetector` (`src/components/Scanner.tsx`); el botón solo aparece si el navegador la soporta.
- En producción: API + PostgreSQL con transacciones, usuarios por rol y conexión real con el web service
  de facturación electrónica de ARCA (WSFEv1) para obtener el CAE.

## Comandos

```bash
npm install
npm run dev          # http://localhost:3005
npm run build && npm run lint
npm run preview      # :3005
npm run screenshots  # con preview corriendo
```

## Despliegue

`wrangler.jsonc` publica `./dist` como archivos estáticos en Cloudflare Workers. Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://norte-demo.<cuenta>.workers.dev
```

---
Diseño y desarrollo: INIMEG ANALYTICS.
