# Mader_Arte.dc — Database Reference

## Connection

PostgreSQL via `DATABASE_URL` environment variable (Replit-managed).
Drizzle ORM is used for all queries. Schema files are in `lib/db/src/schema/`.

## Schema Overview

### `admins`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| email | text UNIQUE NOT NULL | Login identifier |
| password_hash | text NOT NULL | bcrypt, 12 rounds |
| name | text | Display name |
| created_at | timestamp | Default: now() |

**Current admins:**
- `admin@maderarte.dc` / `maderadmin2024`
- `maderart@gmail.com` / `maderadmin2024`

### `projects`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| title | text NOT NULL | |
| description | text | |
| category | text | |
| location | text | |
| year | integer | |
| images | text[] | Array of image URLs |
| featured | boolean | Default: false |
| sort_order | integer | Default: 0 |
| created_at | timestamp | |

### `services`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| title | text NOT NULL | |
| description | text NOT NULL | |
| icon | text | Icon key (e.g., "kitchen", "wardrobe") |
| sort_order | integer | Default: 0 |

### `categories`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| name | text NOT NULL | |
| slug | text UNIQUE NOT NULL | URL-safe identifier |
| description | text | |
| sort_order | integer | Default: 0 |

### `products`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| name | text NOT NULL | |
| description | text | |
| category_id | integer FK → categories | |
| price | numeric | Optional |
| image_url | text | Primary image |
| stock | integer | Default: 0 |
| is_unique | boolean | Unique piece, single unit |
| is_sold | boolean | Default: false |
| featured | boolean | Default: false |
| status | text | active / inactive / out_of_stock / sold |
| sort_order | integer | Default: 0 |
| created_at | timestamp | |

### `orders`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| order_number | text | Auto-generated PED-XXXXXX |
| product_id | integer FK → products | Optional |
| product_name | text NOT NULL | Snapshot at time of order |
| client_name | text NOT NULL | |
| client_email | text NOT NULL | |
| client_phone | text | |
| city | text | |
| quantity | integer | Default: 1 |
| total_price | numeric | |
| payment_method | text | transferencia / efectivo |
| notes | text | Client notes |
| status | text | pending / approved / rejected / completed |
| receipt_url | text | Uploaded comprobante path |
| receipt_status | text | awaiting / submitted / verifying / confirmed / rejected |
| admin_notes | text | Internal notes |
| created_at | timestamp | |

Order number format: `PED-000001` (auto-generated after insert using padded ID).

### `quotes`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| client_name | text NOT NULL | |
| client_last_name | text | |
| client_email | text NOT NULL | |
| client_phone | text | |
| city | text | |
| project_description | text NOT NULL | |
| material | text | |
| dimensions | text | |
| budget | text | Client's budget reference |
| notes | text | Admin notes |
| status | text | pending / reviewing / quoted / accepted / rejected / finished |
| created_at | timestamp | |

### `settings`
Single row (auto-created on first GET). All columns are nullable except id.

| Column | Notes |
|--------|-------|
| id | serial PK |
| phone | Contact phone |
| whatsapp | WhatsApp number (e.g., +5492622551234) |
| instagram | Instagram handle |
| email | Contact email |
| address | Physical address / zone |
| business_hours | e.g., Lunes a Viernes 9:00 a 18:00hs |
| hero_title | Homepage hero title |
| hero_subtitle | Homepage hero subtitle |
| footer_text | Footer text |
| bank_name | Bank name for transfers |
| bank_owner | Account holder name |
| bank_alias | CBU/CVU alias |
| bank_cvu | CVU (22 digits) |
| bank_cbu | CBU (22 digits) |
| bank_observations | Additional transfer instructions |
| cash_payment_text | Instructions for cash payment |

### `notifications`
| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| type | text | quote / order / info |
| title | text NOT NULL | |
| message | text NOT NULL | |
| read | boolean | Default: false |
| related_id | text | ID of related entity |
| related_type | text | order / quote |
| created_at | timestamp | |

## Migrations

Using `drizzle-kit push` (dev) — no migration files, schema is authoritative.

```bash
# Push schema changes to dev DB
pnpm --filter @workspace/db run push

# Re-seed admin and categories
cd artifacts/api-server && node scripts/seed-admin.mjs
```

## Backup

```bash
# Export
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Restore
psql $DATABASE_URL < backup_YYYYMMDD.sql
```
