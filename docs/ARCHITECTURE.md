# Mader_Arte.dc — Architecture

## Overview

Mader_Arte.dc is a premium custom carpentry studio website for a Mendoza-based business. It is a full-stack monorepo built on Replit with a contract-first API design.

## Monorepo Structure

```
workspace/
├── artifacts/
│   ├── api-server/          # Express 5 API (port 8080, path /api)
│   └── mader-arte/          # React + Vite frontend (port 22948, path /)
├── lib/
│   ├── api-spec/            # OpenAPI 3.0 spec (source of truth)
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle ORM schema + migrations
├── scripts/                 # Shared utility scripts
└── docs/                    # Project documentation
```

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 24, TypeScript 5.9 |
| Frontend | React 19, Vite, TailwindCSS, Framer Motion |
| Routing | wouter |
| State | React Query (@tanstack/react-query) |
| API | Express 5 |
| Database | PostgreSQL + Drizzle ORM |
| Validation | Zod v4, drizzle-zod |
| API Codegen | Orval (from OpenAPI spec) |
| Emails | Resend SDK |
| Logging | pino + pino-pretty |
| Build | esbuild (API), Vite (frontend) |
| Auth | Session-based (express-session + bcrypt) |
| File uploads | multer |

## Architecture Principles

### Contract-First API
The OpenAPI spec (`lib/api-spec/openapi.yaml`) is the single source of truth. After any change:
```bash
pnpm --filter @workspace/api-spec run codegen
```
This generates:
- `lib/api-client-react/src/generated/` — React Query hooks for the frontend
- `lib/api-zod/src/generated/` — Zod schemas for backend validation

### Shared Proxy Routing
A reverse proxy routes traffic by path:
- `/` → frontend (React app)
- `/api` → API server (Express)

### Authentication
- Session-based with `express-session`
- Passwords hashed with `bcrypt` (12 rounds)
- Admin table in PostgreSQL
- All `/admin/*` routes protected client-side via `ProtectedRoute`
- All admin API routes protected server-side via `requireAdmin` middleware

## Data Flow

```
Client Request
    ↓
Reverse Proxy (Replit)
    ↓
React App (Vite) or Express API
    ↓
Drizzle ORM
    ↓
PostgreSQL
```

## Email Architecture

Emails use Resend SDK with graceful no-op when `RESEND_API_KEY` is not configured.
Triggered events:
- Order created → admin + client notification
- Order status changed (approved/rejected/completed) → client notification
- Quote created → admin + client confirmation
- Quote status changed → client notification

## File Upload Architecture

- Frontend: `/api/media/upload` (general images)
- Backend: multer disk storage → `artifacts/mader-arte/public/uploads/`
- Receipt uploads: separate endpoint `/api/orders/:id/receipt` → `public/uploads/receipts/`
- Served statically by Vite dev server and Nginx in production
