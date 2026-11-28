# INIMEG ANALYTICS — Web oficial

Sitio comercial bilingüe (ES/EN) de INIMEG ANALYTICS. Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zod.

## Requisitos
- Node.js 20.9 o superior (recomendado 22 LTS) y npm.

## Instalación y ejecución local
```bash
cd main-website
cp .env.example .env.local   # completar email/WhatsApp si se quiere mostrarlos
npm install
npm run dev                  # http://localhost:3000  (redirige a /es o /en según el navegador)
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en el puerto 3000 |
| `npm run build` | Build de producción (genera estático todo lo posible) |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint (reglas de Next.js + TypeScript) |
| `npm run typecheck` | Verificación de tipos |

## Estructura
```
src/
├── app/
│   ├── [lang]/                 Todas las páginas bajo /es y /en
│   │   ├── layout.tsx          Layout raíz: fuentes, header, footer, metadata por idioma
│   │   ├── page.tsx            Home (hero, servicios, proyectos, proceso, estudio, contacto)
│   │   ├── services/[slug]/    Detalle de cada servicio
│   │   ├── work/[slug]/        Detalle de cada proyecto del portfolio
│   │   ├── contact/            Página de contacto (acepta ?type=webapp para preseleccionar)
│   │   ├── privacy/            Política de privacidad
│   │   └── not-found.tsx       404
│   ├── api/contact/route.ts    API del formulario (validación, honeypot, rate limit, envío)
│   ├── sitemap.ts · robots.ts  SEO
│   └── globals.css             Tokens de marca y estilos base
├── components/                 Header, Footer, Hero, Sections, ContactForm, Icons, Logo…
├── content/es.ts · en.ts       TODO el texto del sitio (TypeScript verifica que ambos idiomas coincidan)
├── lib/                        Configuración del sitio, SEO, esquema y entrega del formulario
└── proxy.ts                    Redirección de idioma (Accept-Language + cookie)
```

## Formulario de contacto
Validación con el mismo esquema Zod en navegador y servidor, campo honeypot anti-bots y límite de 5 envíos por minuto por IP. El destino se elige por variables de entorno:

1. **Resend** (`RESEND_API_KEY` + `CONTACT_TO_EMAIL`): email real con "responder a" el cliente.
2. **Webhook** (`CONTACT_WEBHOOK_URL`): POST JSON a Make, n8n, Zapier, Slack, etc.
3. **Archivo local** (sin configuración, solo en servidor propio): guarda en `.data/leads.jsonl`.
4. **Sin proveedor en Cloudflare**: la API responde 503 y el formulario ofrece enviar la consulta por email o WhatsApp con el mensaje ya escrito (requiere `NEXT_PUBLIC_CONTACT_EMAIL` y/o `NEXT_PUBLIC_WHATSAPP`).

### Activar Resend (10 minutos, gratis)
1. Crear cuenta en resend.com y una API key.
2. (Recomendado) Verificar el dominio propio en Resend → DNS en Cloudflare.
3. `npx wrangler secret put RESEND_API_KEY` (el email destino ya está en `wrangler.jsonc`).
4. Redeploy. Probar el formulario.

## Capturas del portfolio
Las tarjetas de proyectos usan `public/work/halden-cover.png` y `public/work/plano-cover.png` si existen; si no, muestran una portada gráfica. Para actualizarlas: reemplazar esos PNG (16:10, mínimo 1600×1000).

## Despliegue
Destino: **Cloudflare Workers** vía OpenNext (`wrangler.jsonc`, `open-next.config.ts`). `npm run cf:preview` prueba localmente en el runtime de Cloudflare; `npm run cf:deploy` publica (requiere `wrangler login`). Detalle en `../documentation/DEPLOYMENT.md`.

## Seguridad
- Cabeceras de seguridad en `next.config.ts` (HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy).
- Ningún secreto en el código: todo por variables de entorno. `.env*.local` está en `.gitignore`.
- El HTML del email escapa todo el contenido ingresado por el usuario.
