# Mader_Arte.dc — API Reference

Base path: `/api`  
Content-Type: `application/json`  
Authentication: Session cookie (`connect.sid`) required for write operations on admin endpoints.

## Auth

### POST /auth/login
Login with admin credentials.
```json
Request: { "email": "maderart@gmail.com", "password": "maderadmin2024" }
Response 200: { "id": 1, "email": "maderart@gmail.com", "name": "Admin Principal" }
Response 401: { "error": "Invalid credentials" }
```

### POST /auth/logout
```
Response 204: (no body)
```

### GET /auth/me
```
Response 200: { "id": 1, "email": "...", "name": "..." }
Response 401: { "error": "Unauthorized" }
```

## Stats

### GET /stats
Returns aggregate metrics for the dashboard.
```json
{
  "totalProjects": 6,
  "totalQuotes": 12,
  "pendingQuotes": 3,
  "approvedQuotes": 5,
  "rejectedQuotes": 2,
  "featuredProjects": 3,
  "totalProducts": 8,
  "soldProducts": 1,
  "totalOrders": 4,
  "pendingOrders": 2,
  "approvedOrders": 1,
  "rejectedOrders": 0,
  "completedOrders": 1,
  "unreadNotifications": 2
}
```

## Projects

### GET /projects
Query params: `featured=true`

### POST /projects *(admin)*
```json
{ "title": "...", "description": "...", "category": "...", "images": ["..."], "featured": false }
```

### PATCH /projects/:id *(admin)*
### DELETE /projects/:id *(admin)*

## Services

### GET /services
### POST /services *(admin)*
```json
{ "title": "...", "description": "...", "icon": "kitchen", "sortOrder": 0 }
```
### PATCH /services/:id *(admin)*
### DELETE /services/:id *(admin)*

## Categories

### GET /categories
### POST /categories *(admin)*
### PATCH /categories/:id *(admin)*
### DELETE /categories/:id *(admin)*

## Products

### GET /products
Query params: `status=active`, `categoryId=1`, `featured=true`

### POST /products *(admin)*
```json
{
  "name": "...", "description": "...", "categoryId": 1,
  "price": "15000", "stock": 3, "isUnique": false,
  "imageUrl": "/uploads/...", "status": "active", "featured": false
}
```

### GET /products/:id
### PATCH /products/:id *(admin)*
### DELETE /products/:id *(admin)*

## Orders

### GET /orders
Query params: `status=pending`

### POST /orders
Creates an order. Auto-generates `PED-XXXXXX` number. Sends email to client and admin.
```json
{
  "productId": 1,
  "productName": "Mesa de Nogal",
  "clientName": "Juan Pérez",
  "clientEmail": "juan@email.com",
  "clientPhone": "+549...",
  "city": "Mendoza",
  "quantity": 1,
  "totalPrice": "45000",
  "paymentMethod": "transferencia",
  "notes": "..."
}
```

### GET /orders/:id
### PATCH /orders/:id *(admin)*
```json
{ "status": "approved", "adminNotes": "...", "receiptStatus": "confirmed" }
```
Status change to `approved`, `rejected`, or `completed` triggers client email.

### POST /orders/:id/receipt
Multipart form-data, field: `file` (JPG/PNG/PDF/WEBP, max 10MB).
Sets `receiptStatus: "submitted"` and saves file to `/uploads/receipts/`.

## Quotes

### GET /quotes
Query params: `status=pending`

### POST /quotes
Sends email to admin + client confirmation.
```json
{
  "clientName": "...", "clientLastName": "...", "clientEmail": "...",
  "clientPhone": "...", "city": "...",
  "projectDescription": "...", "material": "...", "dimensions": "...", "budget": "..."
}
```

### GET /quotes/:id
### PATCH /quotes/:id *(admin)*
```json
{ "status": "accepted", "notes": "..." }
```
Status change triggers client email.

## Settings

### GET /settings
Auto-creates default row if missing.

### PATCH /settings *(admin)*
All fields are optional. See DATABASE.md for full field list.

## Media

### POST /media/upload *(admin)*
Multipart form-data, field: `file` (images only, max 10MB).
```json
Response: { "url": "/uploads/filename.jpg", "filename": "filename.jpg" }
```

## Notifications

### GET /notifications
Returns recent notifications for the admin panel.

### PATCH /notifications/:id/read *(admin)*
Marks a notification as read.

### POST /notifications/read-all *(admin)*
Marks all notifications as read.
