# Mader_Arte.dc — Security

## Authentication

- **Method**: Session-based (express-session)
- **Storage**: Server-side session (MemoryStore in dev, configure Redis for production scale)
- **Password hashing**: bcrypt with 12 salt rounds
- **Session secret**: `SESSION_SECRET` env var (required, min 32 chars)
- **Session expiry**: 7 days (configure in `express-session` options)

## Admin Route Protection

- **Server-side**: `requireAdmin` middleware on all `/api/admin/*` routes and write operations
- **Client-side**: `ProtectedRoute` component redirects unauthenticated users to `/admin/login`
- Auth check: `GET /api/auth/me` returns 401 if session invalid

## File Upload Security

### `/api/media/upload` (product/project images)
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`
- Max size: 10MB
- Filename: timestamp + random string (prevents enumeration)
- Admin-only: requires authentication

### `/api/orders/:id/receipt` (payment receipts)
- Allowed extensions: `.jpg`, `.jpeg`, `.png`, `.pdf`, `.webp`
- Max size: 10MB
- Public endpoint (clients upload their own receipts)
- Files stored in `/public/uploads/receipts/`

### Recommendations for Production
- Serve uploaded files through a CDN or object storage (S3/R2) instead of the local filesystem
- Validate file content (magic bytes), not just extension
- Consider virus scanning for uploaded PDFs

## Input Validation

All API inputs are validated using Zod schemas generated from the OpenAPI spec:
- Route params validated via `*Params` schemas
- Request bodies validated via `*Body`/`*Input` schemas
- Validation errors return `400 { error: "..." }`

## SQL Injection

Drizzle ORM uses parameterized queries exclusively. No raw SQL is constructed from user input.

## XSS

- React escapes all output by default
- No `dangerouslySetInnerHTML` usage

## CORS

The API and frontend are served from the same origin via the Replit reverse proxy, so CORS is not an issue in this setup.

## Sensitive Data

- Passwords are never returned in API responses
- `passwordHash` field is excluded from all admin response schemas
- Pino logger redacts `Authorization` and `Cookie` headers

## Recommendations Before Go-Live

1. **Change default admin password** (both accounts)
2. **Set strong `SESSION_SECRET`** (32+ random chars): `openssl rand -hex 32`
3. **Switch to Redis session store** for multi-instance deployments
4. **Add rate limiting** to login endpoint to prevent brute force
5. **Enable HTTPS** (handled by Replit for `.replit.app` domains)
6. **Move uploads to object storage** (Replit Object Storage / S3)
