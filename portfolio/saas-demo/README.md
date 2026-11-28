# Pulso — SaaS para gimnasios (demo 8 de INIMEG ANALYTICS)

**Pulso** es un SaaS **ficticio** que atiende a varios gimnasios desde una misma plataforma.
Proyecto demostrativo: Pulso, los gimnasios, socios, DNI y precios son inventados.

Muestra el servicio de **desarrollo de productos SaaS**: multi-tenant, personalización por cliente,
roles (dueño del gimnasio, recepción, socio, proveedor del SaaS) y métricas del negocio.

## Qué incluye

| Sección | Qué hace |
|---|---|
| Inicio | Elegir gimnasio (Atlas Gym, Box Fuego, Estudio Prana) o entrar a la consola |
| Consola de Pulso | MRR de 12 meses, gimnasios, socios gestionados, alta de gimnasio nuevo con plantilla, color y plan |
| Gimnasio · Inicio | Socios activos, cobrado del mes, vencidas, ingresos del día, altas/bajas, ocupación por franja, vencimientos próximos |
| Recepción | Búsqueda por número, DNI o nombre; acceso permitido o denegado por cuota vencida o límite semanal; cobro en el momento |
| Clases | Grilla semanal con cupo, lista de reservas, anotar socios y tomar asistencia |
| Socios | Filtros por estado y plan, ficha con pagos, ingresos y reservas, alta con primer cobro |
| Pagos | Cobros por mes, por día y por medio de pago, exportación CSV |
| App del socio | Teléfono con la marca del gimnasio: cuota, reservas y carnet |
| Ajustes | Nombre, color de marca (se aplica en vivo), precios de planes y plan de Pulso |

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4, ruteo por hash (`#/g/<gimnasio>/...`).
- **Multi-tenant**: cada gimnasio es un objeto aislado en el estado; todas las acciones llevan el id del tenant
  (`src/lib/store.tsx`). La marca se aplica redefiniendo la variable CSS `--color-brand` por tenant.
- **Reglas** en `src/lib/logic.ts`: estado de cuota, control de acceso, visitas semanales, extensión de pagos.
- **Datos**: `src/data/seed.ts` genera socios, pagos de 4 meses, reservas y check-ins de forma determinística; `localStorage`
  con "Reiniciar demo".
- En producción: PostgreSQL con `tenant_id` y row-level security, subdominio por gimnasio, autenticación por rol,
  cobro recurrente con Mercado Pago, app móvil (PWA o nativa) y facturación del SaaS.

## Comandos

```bash
npm install
npm run dev          # http://localhost:3008
npm run build && npm run lint
npm run preview      # :3008
npm run screenshots  # con preview corriendo
```

## Despliegue

`wrangler.jsonc` publica `./dist` como archivos estáticos en Cloudflare Workers. Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://pulso-demo.<cuenta>.workers.dev
```

---
Diseño y desarrollo: INIMEG ANALYTICS.
