# Mader_Arte.dc — Email System

## Provider

**Resend** — [resend.com](https://resend.com)

The system uses the Resend SDK (`resend` package). If `RESEND_API_KEY` is not set, all email functions are no-ops (logged as info, app continues normally).

## Configuration

| Variable | Example |
|----------|---------|
| `RESEND_API_KEY` | `re_xxxxxxxxxxxx` |
| `RESEND_FROM` | `Mader_Arte.dc <noreply@maderarte.dc>` |
| `ADMIN_EMAIL` | `maderart@gmail.com` |
| `SITE_URL` | `https://maderarte.replit.app` |

## Email Templates

All templates are in `artifacts/api-server/src/lib/email.ts`.

Templates are inline HTML with:
- Dark header with brand name
- Orange (`#C8602A`) accent bar
- Content section with data tables
- Footer with WhatsApp link (pulled from DB settings)
- Responsive: max-width 600px

## Events & Recipients

| Event | To Admin | To Client |
|-------|----------|-----------|
| Quote created | ✅ Full details | ✅ Confirmation |
| Quote status updated | ❌ | ✅ Status + message |
| Order created | ✅ Full details | ✅ Order # + payment info |
| Order status: approved | ❌ | ✅ Confirmation |
| Order status: rejected | ❌ | ✅ Notification |
| Order status: completed | ❌ | ✅ Thank you |

## Email Functions

```typescript
// lib/email.ts

sendQuoteNotification(quote)          // On quote creation
sendQuoteStatusUpdate(quote)          // On quote PATCH (non-pending status)
sendOrderNotification(order)          // On order creation — includes bank details if transfer
sendOrderStatusUpdate(order)          // On order PATCH (approved/rejected/completed)
```

## Order Received Email (Client)

Includes:
- Order number (PED-XXXXXX)
- Product name, quantity, total
- Payment method
- If transferencia: bank alias, CVU, CBU (fetched live from settings table)
- If efectivo: custom text from settings
- WhatsApp link

## Domain Verification (Resend)

1. Add domain at resend.com/domains
2. Add DNS records: SPF, DKIM, DMARC
3. Once verified, use `noreply@yourdomain.com` as FROM

Until verified, use `onboarding@resend.dev` (Resend's test address, works only for account owner's email).

## Logs

All email send/skip/fail events are logged via pino:
```
INFO  Email sent       { to, subject, tag }
INFO  Email skipped — RESEND_API_KEY not set
ERROR Email send failed { err, to, subject }
```
