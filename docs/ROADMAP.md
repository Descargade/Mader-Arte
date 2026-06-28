# Mader_Arte.dc — Roadmap

## ✅ Completed (Phase 1 + Phase 2)

### Public Website
- [x] Landing page with hero, benefits, featured projects, materials, contact CTA
- [x] `/proyectos` — portfolio with category filter and image gallery
- [x] `/servicios` — services page with how-we-work process
- [x] `/productos` — product catalog with search + category filter
- [x] `/productos/:id` — product detail with order flow + WhatsApp button
- [x] `/presupuesto` — quote request form

### Admin Panel
- [x] Session authentication (login/logout, protected routes)
- [x] `/admin` — dashboard with 12 metrics + bar charts + recent activity
- [x] `/admin/proyectos` — project CRUD + image upload
- [x] `/admin/presupuestos` — quote management with status updates
- [x] `/admin/pedidos` — order management with PED-XXXXXX numbers + receipt management
- [x] `/admin/productos` — product catalog CRUD + image upload
- [x] `/admin/configuracion` — settings: contact, bank transfer, cash payment, hero text

### System
- [x] OpenAPI contract-first architecture
- [x] PostgreSQL + Drizzle ORM
- [x] Resend email system (orders + quotes)
- [x] In-app notifications
- [x] File uploads (images + payment receipts)
- [x] Auto-generated order numbers (PED-XXXXXX)
- [x] Pino logging

## 🔜 Phase 3 — Growth Features

### High Priority
- [ ] **Customer portal** — clients track their order status with order number
- [ ] **Redis session store** — for production scalability
- [ ] **Object storage** — move uploads to Replit Object Storage or S3/R2
- [ ] **Rate limiting** — on login and public API endpoints
- [ ] **Admin password change UI** — self-service in settings panel

### Medium Priority
- [ ] **Multi-image gallery** for products (currently single imageUrl)
- [ ] **Project detail page** (`/proyectos/:id`) — full slideshow
- [ ] **SEO per-page dynamic titles** — using react-helmet or similar
- [ ] **Sitemap.xml** generation
- [ ] **Material catalog page** — `/materiales` dedicated page
- [ ] **Analytics integration** — Google Analytics or Plausible

### Nice to Have
- [ ] **WhatsApp Business integration** — auto-reply on new order
- [ ] **PDF quote generation** — downloadable from admin
- [ ] **Social proof** — customer testimonials section
- [ ] **Instagram feed** — pull recent posts automatically
- [ ] **Inventory alerts** — notify admin when stock is low
- [ ] **Discount codes** — for returning clients
