# Activación de Compras

Plataforma de activación (expediting) de líneas de OC y posiciones de contrato. Los agentes coordinan por mail con proveedores, Compras, solicitantes y logística; nadie del cliente entra a la plataforma: todo se resuelve respondiendo mails.

- **Next.js 16** en Vercel, con login genérico.
- **Postgres (Neon)** para el estado de la aplicación y los mails recibidos.
- **Resend** para enviar y recibir mails.
- **Anthropic (Claude)** para interpretar cada respuesta con un nivel de certeza.

## Variables de entorno (Vercel › Settings › Environment Variables)

| Variable | Para qué | Ejemplo |
|---|---|---|
| `ANTHROPIC_API_KEY` | Agente de interpretación. Sin ella se usan reglas locales | `sk-ant-…` |
| `ANTHROPIC_MODEL` | Modelo de Claude (opcional) | `claude-sonnet-4-5` |
| `APP_PASSWORD` | Clave del login | — |
| `APP_USER` | Usuario del login | `demo` |
| `AUTH_SECRET` | Firma de la sesión. Cadena aleatoria larga | `openssl rand -hex 32` |
| `DATABASE_URL` | Conexión a Neon. Sin ella los datos quedan solo en el navegador | `postgresql://…?sslmode=require` |
| `MAIL_FROM` | Remitente (dominio verificado en Resend) | `Activación de Compras <activacion@terabound.com>` |
| `MAIL_REPLY_TO` | Casilla con recepción habilitada en Resend; ahí llegan las respuestas | `activacion@respuestas.terabound.com` |
| `RESEND_API_KEY` | Envío y lectura de mails | `re_…` |

## Recepción de respuestas

1. En Resend › Domains, agregá el subdominio `respuestas.terabound.com` y habilitá **Receiving**.
2. Cargá en el DNS el registro MX que indica Resend. No afecta el correo de Google Workspace de `terabound.com`.
3. Poné `MAIL_REPLY_TO` con una casilla de ese subdominio.

La aplicación consulta los mails recibidos cada minuto (configurable en Agentes) y vincula cada respuesta por la referencia `COM-#####` del asunto.

## Desarrollo local

```bash
cp .env.example .env.local   # completar valores
npm install
npm run dev                  # http://localhost:3000
```

## Pasar una versión nueva del artefacto

El artefacto de claude.ai y esta aplicación usan el mismo código: la interfaz detecta sola si corre en claude.ai (usa los conectores) o en este servidor (usa las rutas `/api`).

1. Guardá el `index.html` del artefacto (o pedile a Claude que lo lea).
2. `npm run import:artifact -- ruta/al/index.html`
3. `npm run build` para verificar, commit y push. Vercel publica solo.

## Estructura

- `app/route.ts`: sirve la aplicación (HTML en `lib/appHtml.ts`, generado desde `templates/app.html` con `npm run build:html`).
- `public/app.js` y `public/app.css`: la interfaz y la lógica de los agentes.
- `app/api/*`: login, estado, envío de mails, recepción y interpretación.
- `proxy.ts`: exige sesión en todo salvo el login.
- Tablas en Postgres (se crean solas): `acp_app_states`, `acp_inbound_emails`.

## Limitaciones conocidas

- Los recordatorios y el escalamiento al jefe de Compras corren mientras la aplicación está abierta en algún navegador. El próximo paso es moverlos a un Vercel Cron.
- El estado se guarda como un único documento JSON. El modelo de datos relacional queda para la versión de producto.
- WhatsApp y el agente de voz siguen simulados.
