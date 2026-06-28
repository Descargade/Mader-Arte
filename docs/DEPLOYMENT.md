# Mader_Arte.dc — Deployment Guide

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `SESSION_SECRET` | ✅ | Secret for express-session (min 32 chars) |
| `RESEND_API_KEY` | ⚠️ | Resend API key for emails |
| `RESEND_FROM` | ⚠️ | From address (e.g., `Mader_Arte.dc <noreply@maderarte.dc>`) |
| `ADMIN_EMAIL` | ⚠️ | Admin notification email (default: maderart@gmail.com) |
| `SITE_URL` | ℹ️ | Base URL for email links |
| `NODE_ENV` | ℹ️ | `production` in production |

## Replit Deployment

1. Click **Deploy** in the Replit header
2. Ensure all environment variables are set in the Secrets panel
3. The platform will build and serve both the frontend and API server

### Service Routing
- Frontend (React/Vite) → path `/`
- API (Express) → path `/api`

Both services are routed by Replit's shared reverse proxy.

## First-Time Setup

```bash
# 1. Push database schema
pnpm --filter @workspace/db run push

# 2. Seed admin users and categories
cd artifacts/api-server && node scripts/seed-admin.mjs

# 3. Build (validates everything compiles)
pnpm run build
```

## Codegen (after OpenAPI changes)

```bash
pnpm --filter @workspace/api-spec run codegen
```

## Setting Up Email (Resend)

1. Create account at [resend.com](https://resend.com)
2. Add and verify your domain (e.g., `maderarte.dc`)
3. Create an API key in Resend dashboard
4. Set in Replit Secrets: `RESEND_API_KEY=re_xxxx`
5. Set `RESEND_FROM=Mader_Arte.dc <noreply@maderarte.dc>`
6. Set `ADMIN_EMAIL=maderart@gmail.com`

Without `RESEND_API_KEY`, the app runs normally but emails are silently skipped (logged as info).

## Production Checklist

- [ ] `DATABASE_URL` set
- [ ] `SESSION_SECRET` set (32+ random chars)
- [ ] `RESEND_API_KEY` set
- [ ] `RESEND_FROM` set with verified domain
- [ ] `ADMIN_EMAIL` set
- [ ] Admin password changed from default
- [ ] DB schema pushed and seeded
- [ ] Build passes: `pnpm run build`
- [ ] Typecheck passes: `pnpm run typecheck`

## Database Backup

```bash
# Export production database
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M).sql

# Restore
psql $NEW_DATABASE_URL < backup_YYYYMMDD_HHMM.sql
```

## Applying Schema Changes to Production

```bash
# After updating lib/db/src/schema/
pnpm --filter @workspace/db run push   # runs against DATABASE_URL
```

> drizzle-kit push is safe for additive changes. For destructive changes (dropping columns/tables), always backup first.
