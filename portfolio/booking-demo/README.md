# Alba — Turnos online (demo 4 de INIMEG ANALYTICS)

Sistema de turnos, agenda y pacientes para **Alba — Odontología integral**, una clínica **ficticia**
con 4 profesionales. Proyecto demostrativo: clínica, profesionales, pacientes y datos inventados.

Muestra el servicio de **sistemas de turnos, reservas y clientes**, aplicable a consultorios,
estudios, peluquerías, talleres o cualquier negocio que trabaje con agenda.

## Qué incluye

**Vista paciente (`#/reservar`)**: reserva en 4 pasos (tratamiento → profesional o "primer turno
disponible" → día y hora → datos validados con Zod) y confirmación con código.

**Vista clínica**
| Sección | Qué hace |
|---|---|
| Panel | Turnos de hoy, ocupación semanal, ausentismo antes/después de los recordatorios, reservas online, próximos turnos |
| Agenda | Día (columnas por profesional) o semana (un profesional); arrastrar para mover con validación; clic en hueco para cargar un turno; bloqueos de horario; detalle con cambio de estado e historial |
| Pacientes | Búsqueda, ficha con visitas, ausencias, próximo turno, notas e historial |
| Recordatorios | Turnos del próximo día hábil, vista previa del WhatsApp y envío masivo (simulado) |
| Lista de espera | Horarios compatibles sugeridos según preferencia y asignación en un clic |

## Arquitectura

- **SPA estática**: React 19 + TypeScript + Vite + Tailwind CSS 4 + Zod.
- **Datos en el navegador**: `src/data/seed.ts` genera 8 semanas de historia y 3 de agenda futura,
  relativas al día de hoy. El estado vive en un reducer (`src/lib/store.tsx`) persistido en
  `localStorage`; cada visitante tiene su copia y el botón "Reiniciar demo" la regenera.
- **Reglas de agenda** en `src/lib/agenda.ts`: horarios por profesional, duración del tratamiento,
  bloqueos y superposición. Son las mismas que usaría un backend real.
- En producción: API + PostgreSQL, envío real por WhatsApp Business API o email, y login por rol
  (recepción, profesional, administración).

## Comandos

```bash
npm install
npm run dev          # http://localhost:3004
npm run build        # typecheck + build a ./dist
npm run lint
npm run preview      # sirve ./dist en :3004
npm run screenshots  # con preview corriendo
```

Variables: `VITE_STUDIO_URL` (URL de la web oficial, se incrusta al compilar).

## Despliegue

Igual que el demo 3: `wrangler.jsonc` publica `./dist` como archivos estáticos en Cloudflare Workers
(sin consumo de CPU). Requiere la aprobación de Mariano.

```bash
VITE_STUDIO_URL=https://web.inimeg.workers.dev npm run cf:deploy   # → https://alba-demo.<cuenta>.workers.dev
```

---
Diseño y desarrollo: INIMEG ANALYTICS.
