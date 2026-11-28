# Mesa — Tablero de ventas (demo 3 de INIMEG ANALYTICS)

Dashboard de ventas y análisis para **Mesa — Cocina de barrio**, una cadena gastronómica
**ficticia** de 4 sucursales en Buenos Aires. Proyecto demostrativo: empresa, productos y datos inventados.

Muestra el servicio de **dashboards y plataformas de análisis**: convertir los datos que un negocio
ya genera (punto de venta, facturación, planillas) en un tablero que responde preguntas concretas.

## Qué incluye

| Sección | Qué muestra |
|---|---|
| Resumen | Ventas, tickets, ticket promedio y costo de mercadería vs. período anterior; evolución diaria; ranking de sucursales y platos; alertas del día |
| Sucursales | Tabla comparativa (ventas por silla/día, costo, tendencia), venta por día de semana, objetivo mensual con proyección |
| Productos | Mix por categoría, ingeniería de menú (matriz popularidad × margen), detalle ordenable y exportable a CSV |
| Horarios | Mapa de calor día × hora, hora pico, franja tranquila y personal sugerido por local |
| Alertas | Reglas explicables (caída por día de semana, costo sobre objetivo, platos en alza o baja, sucursal destacada) |
| Ajustes | Objetivo de costo de mercadería y de ventas mensuales (se guardan en el navegador) |

Filtros globales: período (7, 30, 90 días, 12 meses) y sucursales. La comparación usa el período
anterior corrido en semanas completas, para comparar lunes con lunes.

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4 + Recharts.
- **Sin servidor ni base de datos**: `src/data/seed.ts` genera dos años de datos ficticios de forma
  determinística (misma semilla → mismos números) en el navegador. Incluye "historias" para que el
  análisis encuentre algo: Palermo cae los martes, la bondiola crece, el costo de la carne sube.
- `src/lib/metrics.ts`: agregaciones, comparación de períodos, ingeniería de menú y reglas de alertas.
- Navegación por hash (`#/productos`) para funcionar en cualquier hosting estático.
- En un proyecto real, `seed.ts` se reemplaza por una API o un proceso nocturno que lee el punto de venta.

## Comandos

```bash
cp .env.example .env.local   # opcional
npm install
npm run dev          # http://localhost:3003
npm run build        # typecheck + build a ./dist
npm run lint
npm run preview      # sirve ./dist en :3003
npm run screenshots  # con preview corriendo: capturas en documentation/screenshots/dashboard-demo
```

Variables: `VITE_STUDIO_URL` (URL de la web oficial, se incrusta al compilar).

## Despliegue (Cloudflare Workers, archivos estáticos)

`wrangler.jsonc` publica `./dist` como *static assets*: Cloudflare sirve los archivos sin ejecutar
código, así que no consume CPU del plan gratuito. Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://mesa-demo.<cuenta>.workers.dev
```

Cabeceras de seguridad y caché en `public/_headers`. También funciona en Vercel, Netlify o cualquier
servidor de archivos (`dist/`).

---
Diseño y desarrollo: INIMEG ANALYTICS.
