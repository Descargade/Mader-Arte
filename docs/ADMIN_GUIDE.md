# Mader_Arte.dc — Admin Guide

## Access

| | |
|---|---|
| **URL** | `/admin/login` |
| **Email** | `maderart@gmail.com` |
| **Password** | `maderadmin2024` |
| **Alternate email** | `admin@maderarte.dc` |

> ⚠️ Change the password before going live. Contact the developer to update `password_hash` in the `admins` table.

## Panel Sections

### Dashboard `/admin`
- Key metrics: quotes, orders, products, projects
- Bar charts: quote and order status breakdown
- Recent activity tables

### Proyectos `/admin/proyectos`
- Create, edit, delete portfolio projects
- Upload multiple images per project
- Mark as featured (shows on homepage)

### Presupuestos `/admin/presupuestos`
- View all quote requests from clients
- Update status: Pendiente → En Revisión → Presupuestado → Aceptado / Rechazado
- Status changes trigger automatic emails to clients

### Pedidos `/admin/pedidos`
- View all product orders
- Column: `PED-XXXXXX` order number
- View/manage uploaded payment receipts (comprobantes)
- Update receipt status: Enviado → Verificando → Confirmado / Rechazado
- Update order status: Pendiente → Aprobado / Rechazado / Completado
- Status changes trigger automatic emails to clients

### Productos `/admin/productos`
- Full CRUD for the product catalog
- Upload product images directly (no URL required)
- Toggle featured, active/inactive, unique piece
- Manage stock

### Configuración `/admin/configuracion`
- **Información de Contacto**: phone, WhatsApp, Instagram, email, address, hours
- **Transferencia Bancaria**: bank name, owner, alias, CVU, CBU, observations
- **Pago en Efectivo**: custom instructions text
- **Hero Text**: homepage headline and subtitle
- **Pie de Página**: footer text

## Common Tasks

### Add a new product
1. Go to `/admin/productos`
2. Click "Nuevo Producto"
3. Fill in name, category, description, price, stock
4. Upload an image
5. Set as "Activo" and optionally "Destacado"
6. Save

### Manage an order
1. Go to `/admin/pedidos`
2. Click "Gestionar" on the order row
3. Review client details and payment receipt
4. Update receipt status (if applicable)
5. Change order status to "Aprobado" or "Rechazado"
6. Client receives an automatic email

### Configure bank transfer info
1. Go to `/admin/configuracion`
2. Scroll to "Transferencia Bancaria"
3. Click "Editar"
4. Enter Alias, CVU, CBU
5. Click "Guardar"

### Reset admin password
Run from the server:
```bash
cd artifacts/api-server
node -e "
import bcrypt from 'bcrypt';
import pg from 'pg';
const client = new pg.Client({connectionString: process.env.DATABASE_URL});
await client.connect();
const hash = await bcrypt.hash('NEW_PASSWORD', 12);
await client.query('UPDATE admins SET password_hash = \$1 WHERE email = \$2', [hash, 'maderart@gmail.com']);
await client.end();
console.log('Done');
"
```

## Notifications

A notification bell in the top-right of the admin panel shows unread notifications for:
- New orders
- New quotes
- Payment receipts submitted

Click the bell to view and mark as read.
