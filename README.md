# INIMEG ANALYTICS

Monorepo del lanzamiento de INIMEG ANALYTICS: identidad visual, web oficial y proyectos demostrativos del portfolio.

| Carpeta | Qué es | Puerto local |
|---|---|---|
| `brand/` | Logos SVG/PNG, manual de marca, tokens, piezas para redes | — |
| `main-website/` | Web oficial ES/EN (Next.js) | 3000 |
| `portfolio/corporate-demo/` | Demo 1: sitio corporativo de "Halden" (firma ficticia) | 3001 |
| `portfolio/ecommerce-demo/` | Demo 2: tienda "Plano — Desk Goods" + panel admin (marca ficticia) | 3002 |
| `portfolio/dashboard-demo/` | Demo 3: tablero de ventas de "Mesa", cadena gastronómica ficticia (SPA estática) | 3003 |
| `portfolio/booking-demo/` | Demo 4: turnos online y agenda de "Alba", clínica odontológica ficticia | 3004 |
| `portfolio/erp-demo/` | Demo 5: gestión comercial de "Norte Insumos" (stock, ventas, facturación, cuentas corrientes) | 3005 |
| `portfolio/realestate-demo/` | Demo 6: portal + CRM inmobiliario de "Lumen Propiedades" (buscador, mapa, embudo de leads, métricas) | 3006 |
| `portfolio/automation-demo/` | Demo 7: automatizaciones del estudio contable "Ríos & Asoc." (flujos visuales, registro, conciliación real, webhook) | 3007 |
| `portfolio/saas-demo/` | Demo 8: "Pulso", SaaS multi-gimnasio (socios, cuotas, recepción, clases, app del socio, consola) | 3008 |
| `portfolio/field-demo/` | Demo 9: "Frío Sur", servicio técnico con despacho y app offline (PWA, firma, informe PDF) | 3009 |
| `portfolio/modernization-demo/` | Demo 10: "Metalúrgica Ferro", del Excel al sistema (importación de planilla real, planificación por máquina, tablero de planta) | 3010 |
| `documentation/` | Arquitectura, despliegue, guía de contenidos, capturas | — |

## Arranque rápido
```bash
cd main-website && cp .env.example .env.local && npm install && npm run dev
```
Cada app es independiente: tiene su propio `package.json`, `.env.example` y README.

## Documentación
- [Arquitectura y decisiones técnicas](documentation/ARCHITECTURE.md)
- [Despliegue y costos](documentation/DEPLOYMENT.md)
- [Cómo modificar contenidos](documentation/CONTENT_GUIDE.md)
- [Briefs de los demos](documentation/DEMO_BRIEFS.md)
- Capturas: `documentation/screenshots/`

Los proyectos del portfolio son demostraciones propias: empresas, personas y datos ficticios.
