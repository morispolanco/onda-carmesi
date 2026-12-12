# Onda Carmesí — Plataforma Full-Stack de Radionovelas Románticas (Vercel + PostgreSQL)

Aplicación Next.js (App Router) + Prisma + PostgreSQL (Neon) lista para desplegar en Vercel con:
- **Portal Público (`/`)**: Reproductor de radionovelas diarias (5:00 PM hora de Guatemala), registro e inicio de sesión de oyentes y telemetría automática de visitas.
- **Estudio de Creadores (`/studio`)**: Generación de capítulos románticos completos de 30:00 minutos en **1 solo clic** (`/api/episodes/generate`) con continuidad de *cliffhangers*, soporte opcional para OpenRouter/Gemini y programación diaria automática mediante Vercel Cron (`vercel.json` a las `23:00 UTC` = `17:00` Guatemala).
- **Panel Administrativo (`/admin`)**: Listado y gestión de roles de usuarios registrados + analítica completa de visitas, visitantes únicos, reproducciones y retención.

## Despliegue rápido en Vercel
1. Sube esta carpeta a GitHub o ejecuta `vercel`.
2. Crea una base de datos PostgreSQL en **Neon** (o Vercel Postgres) y configura `DATABASE_URL` y `JWT_SECRET` en **Vercel → Settings → Environment Variables**.
3. Opcionalmente agrega `OPENROUTER_API_KEY` para potenciar el generador de capítulos en 1 clic con IA.
4. Ejecuta las migraciones y datos iniciales:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Credenciales iniciales del seed:
   - **Admin**: `admin@ondacarmesi.gt` / `Admin2026!`
   - **Creador**: `guionista@ondacarmesi.gt` / `Creador2026!`
