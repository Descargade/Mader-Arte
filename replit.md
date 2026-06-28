# Mader_Arte.dc

Premium custom carpentry studio website for Mader_Arte.dc — a Mendoza-based custom furniture and interior carpentry studio. The site showcases projects, accepts quote requests, and includes a full admin panel.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, path `/api`)
- `pnpm --filter @workspace/mader-arte run dev` — run the frontend (port 22948, path `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TailwindCSS, Framer Motion, React Query (Orval-generated hooks)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- **OpenAPI spec**: `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- **DB schema**: `lib/db/src/schema/` — projects, services, materials, quotes, settings
- **API routes**: `artifacts/api-server/src/routes/` — projects, services, materials, quotes, stats, settings
- **Frontend**: `artifacts/mader-arte/src/` — pages, components
- **Generated hooks**: `lib/api-client-react/src/generated/api.ts`
- **Generated Zod schemas**: `lib/api-zod/src/generated/api.ts`

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed hooks (frontend) + Zod schemas (backend)
- Single API server shared across all artifacts at `/api` path
- Frontend at root `/`, API at `/api` — routed by Replit's shared proxy
- Settings table auto-creates default row on first GET if missing
- Dates stored as `timestamp` in DB, serialized to ISO string in API responses

## Product

- **Landing page** (`/`): Hero, benefits, featured projects gallery, materials showcase, contact CTA
- **Proyectos** (`/proyectos`): Full portfolio with category filter
- **Presupuesto** (`/presupuesto`): Quote request form
- **Admin** (`/admin`): Dashboard with stats (projects, quotes, pending)
- **Admin Proyectos** (`/admin/proyectos`): CRUD project management
- **Admin Presupuestos** (`/admin/presupuestos`): Quote status management

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, re-run `pnpm --filter @workspace/api-spec run codegen` before touching frontend or backend
- DB dates come out as `Date` objects from Drizzle — always call `.toISOString()` before passing to Zod response parsers
- `images` column is a Postgres array — may come back as `null` from DB, use `?? []` fallback in routes

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
