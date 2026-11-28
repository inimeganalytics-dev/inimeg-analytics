# Metalúrgica Ferro — del Excel al sistema (demo 10 de INIMEG ANALYTICS)

Sistema de gestión de producción para **Metalúrgica Ferro**, un taller metalúrgico **ficticio**.
Proyecto demostrativo: empresa, clientes, productos y pedidos inventados.

Muestra el servicio de **modernización de procesos**: la oficina llevaba los pedidos en una planilla compartida
y planificaba de memoria. La demo importa esa planilla real (con sus errores de siempre), la convierte en órdenes
de producción y arma la planificación por máquina.

## Qué incluye

| Sección | Qué hace |
|---|---|
| Panel | Órdenes activas, porcentaje que llega a tiempo, atrasadas, carga por máquina y próximas entregas |
| Importar planilla | Lee un .xlsx o .csv en el navegador, detecta la fila de títulos y las columnas, unifica clientes y productos escritos de distintas formas, convierte fechas (texto, año de 2 dígitos, fecha serial de Excel) y marca duplicados y datos faltantes. Se corrige en la misma tabla antes de crear las órdenes |
| Órdenes | Listado filtrable por estado, origen (sistema / planilla), ficha con recorrido por máquinas, iniciar y terminar tareas |
| Planificación | Gantt por máquina a 10 días hábiles, secuencia por fecha de entrega o prioridad manual (↑↓), órdenes atrasadas marcadas, recálculo instantáneo |
| Planta | Cola de cada puesto en el orden del plan: qué hacer ahora, qué espera al puesto anterior |

## Lo que es real

- `src/lib/xlsx.ts` lee y escribe .xlsx sin librerías: descomprime el ZIP con `DecompressionStream`, interpreta
  `sharedStrings`, celdas inline y fechas seriales. El botón “Descargar el ejemplo” genera un .xlsx que abre Excel;
  se puede editar y volver a subir.
- `src/data/domain.ts` hace el análisis (coincidencia aproximada de clientes con distancia de Levenshtein,
  alias de productos) y la planificación: cada orden recorre sus máquinas en orden, cada máquina hace una tarea a la vez
  según sus horas por día.
- El archivo no sale del navegador. Los datos de la demo quedan en `localStorage` y se reinician cada día o con “Reiniciar demo”.

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4, ruteo por hash.
- Estado en un reducer (`src/lib/store.tsx`), datos de partida generados con semilla fija.
- En producción: base de datos con las órdenes, usuarios por puesto y sincronización con el sistema contable.

## Comandos

```bash
npm install
npm run dev          # http://localhost:3010
npm run build && npm run lint
npm run preview      # :3010
npm run screenshots  # con preview corriendo
```

## Despliegue

`wrangler.jsonc` publica `./dist` como archivos estáticos en Cloudflare Workers. Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://ferro-demo.<cuenta>.workers.dev
```

---
Diseño y desarrollo: INIMEG ANALYTICS.
