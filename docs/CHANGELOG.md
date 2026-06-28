# Mader_Arte.dc — Changelog

## [2.0.0] — 2026-06-25 (Phase 2 — Professional Improvements)

### Added
- **Email system** — Resend SDK integration with HTML email templates for orders and quotes
- **Order numbers** — Auto-generated `PED-XXXXXX` format on order creation
- **Receipt upload** — Clients can upload payment receipts (comprobante) after ordering
- **Receipt management** — Admin can view receipts and update their verification status
- **Enhanced dashboard** — 12 metric cards (quotes, orders, products breakdowns) + Recharts bar charts + recent activity tables
- **Payment configuration** — Admin settings: bank transfer (alias, CVU, CBU, bank name, owner) + cash payment text
- **Business hours** field in settings
- **WhatsApp buttons** — On product catalog (hover) and product detail page
- **Catalog search** — Live text search on `/productos`
- **Services page** — Public `/servicios` page with service cards + how-we-work process
- **ImageUpload component** — Drag-and-drop image upload replacing URL-only inputs
- **Admin email** `maderart@gmail.com` added as primary admin
- **SEO improvements** — Proper title, description, keywords, OG tags, lang="es"
- **Order status emails** — Client notified when order is approved/rejected/completed
- **Quote status emails** — Client notified on each status change
- **System event logging** — Business events logged via pino (order.created, order.approved, etc.)
- **Documentation** — ARCHITECTURE.md, DATABASE.md, API_REFERENCE.md, ADMIN_GUIDE.md, DEPLOYMENT.md, EMAIL_SYSTEM.md, SECURITY.md, ROADMAP.md

### Changed
- Navbar: replaced anchor links for Servicios, Materiales with routed pages; added Catálogo link
- Settings form: grouped into collapsible sections with edit/save per section
- Admin orders table: shows order number, receipt status column

### Database
- `orders` table: added `order_number`, `receipt_url`, `receipt_status` columns
- `settings` table: added `bank_name`, `bank_owner`, `bank_alias`, `bank_cvu`, `bank_cbu`, `bank_observations`, `cash_payment_text`, `business_hours` columns

---

## [1.0.0] — 2026-06-24 (Phase 1 — MVP)

### Added
- React + Vite frontend with TailwindCSS
- Express 5 API with OpenAPI contract-first architecture
- PostgreSQL + Drizzle ORM
- Session-based admin authentication
- Landing page (hero, benefits, featured projects, materials, contact)
- `/proyectos` — portfolio with filter
- `/presupuesto` — quote request form
- `/productos` — product catalog
- `/productos/:id` — product detail with order flow
- Admin dashboard with basic stats
- Admin: projects, quotes, products, orders, settings management
- In-app notifications system
- File upload endpoint (`/api/media/upload`)
- Pino logging
- Orval codegen (React Query hooks + Zod schemas)
