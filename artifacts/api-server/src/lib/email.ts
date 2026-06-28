import { Resend } from "resend";
import { logger } from "./logger";
import type { ordersTable, quotesTable, settingsTable } from "@workspace/db";
import { db, settingsTable as settings } from "@workspace/db";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM = process.env.RESEND_FROM ?? "Mader_Arte.dc <onboarding@resend.dev>";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "maderart@gmail.com";
const SITE_URL = process.env.SITE_URL ?? "https://maderarte.replit.app";

function isConfigured() {
  return Boolean(resend);
}

async function getSettings(): Promise<typeof settingsTable.$inferSelect | undefined> {
  try {
    const rows = await db.select().from(settings).limit(1);
    return rows[0];
  } catch {
    return undefined;
  }
}

function brandHeader(title: string) {
  return `
    <div style="background:#1a1a1a;padding:24px 32px;text-align:left;">
      <span style="color:#C8602A;font-size:22px;font-weight:700;font-family:Georgia,serif;letter-spacing:-0.5px;">Mader_Arte.dc</span>
      <span style="color:#666;font-size:10px;font-weight:500;letter-spacing:2px;text-transform:uppercase;display:block;margin-top:2px;">Carpintería a Medida · Mendoza</span>
    </div>
    <div style="background:#C8602A;height:3px;"></div>
    <div style="padding:32px 32px 0;">
      <h2 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1a1a1a;font-family:Georgia,serif;">${title}</h2>
    </div>
  `;
}

function brandFooter(whatsapp?: string) {
  const wa = whatsapp ?? "+5492622551234";
  return `
    <div style="margin-top:32px;padding:20px 32px;background:#f8f7f5;border-top:1px solid #e0ddd9;font-size:12px;color:#666;">
      <p style="margin:0;">Carpintería a Medida · Valle de Uco, Mendoza</p>
      <p style="margin:4px 0 0;"><a href="https://wa.me/${wa.replace(/[^0-9]/g,"")}" style="color:#C8602A;">WhatsApp: ${wa}</a></p>
    </div>
  `;
}

function emailWrapper(html: string) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
  <body style="margin:0;padding:0;background:#f8f7f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:32px auto;background:#fff;border:1px solid #e0ddd9;">
    ${html}
    <div style="padding:0 32px 32px;"></div>
  </div>
  </body></html>`;
}

function row(label: string, value: string) {
  return `<tr><td style="padding:6px 0;font-size:13px;color:#666;width:130px;">${label}</td><td style="padding:6px 0;font-size:13px;color:#1a1a1a;font-weight:500;">${value}</td></tr>`;
}

function infoTable(rows: string) {
  return `<table style="width:100%;border-collapse:collapse;margin-top:16px;">${rows}</table>`;
}

function highlight(text: string) {
  return `<div style="background:#f8f7f5;border-left:3px solid #C8602A;padding:12px 16px;margin:20px 0;font-size:13px;color:#1a1a1a;">${text}</div>`;
}

async function send(to: string | string[], subject: string, html: string, tag?: string) {
  if (!isConfigured()) {
    logger.info({ to, subject, tag }, "Email skipped — RESEND_API_KEY not set");
    return;
  }
  try {
    await resend!.emails.send({ from: FROM, to: Array.isArray(to) ? to : [to], subject, html });
    logger.info({ to, subject, tag }, "Email sent");
  } catch (err) {
    logger.error({ err, to, subject, tag }, "Email send failed");
  }
}

export async function sendQuoteNotification(quote: typeof quotesTable.$inferSelect) {
  const cfg = await getSettings();
  const wa = cfg?.whatsapp;

  const adminHtml = emailWrapper(`
    ${brandHeader("Nuevo Presupuesto Recibido")}
    <div style="padding:8px 32px 0;">
      <p style="font-size:14px;color:#444;margin:0 0 16px;">Se recibió una nueva solicitud de presupuesto.</p>
      ${infoTable([
        row("Cliente", escapeHtml(`${quote.clientName} ${quote.clientLastName ?? ""}`)),
        row("Email", escapeHtml(quote.clientEmail)),
        row("Teléfono", escapeHtml(quote.clientPhone ?? "No especificado")),
        row("Ciudad", escapeHtml(quote.city ?? "No especificada")),
        row("Material", escapeHtml(quote.material ?? "No especificado")),
        row("Medidas", escapeHtml(quote.dimensions ?? "No especificadas")),
        row("Presupuesto", escapeHtml(quote.budget ?? "No especificado")),
      ].join(""))}
      ${highlight(`<strong>Descripción:</strong> ${escapeHtml(quote.projectDescription)}`)}
      <a href="${SITE_URL}/admin/presupuestos" style="display:inline-block;margin-top:8px;background:#C8602A;color:#fff;padding:10px 20px;text-decoration:none;font-size:13px;font-weight:600;">Ver en el Panel Admin</a>
    </div>
    ${brandFooter(wa)}
  `);

  const clientHtml = emailWrapper(`
    ${brandHeader(`¡Gracias, ${escapeHtml(quote.clientName)}!`)}
    <div style="padding:8px 32px 0;">
      <p style="font-size:14px;color:#444;margin:0 0 16px;">Recibimos tu solicitud de presupuesto. Nuestro equipo la revisará y te contactará a la brevedad.</p>
      ${highlight(`<strong>Tu consulta:</strong><br/>${escapeHtml(quote.projectDescription)}`)}
      <p style="font-size:13px;color:#666;margin-top:20px;">Podés escribirnos directamente por WhatsApp si necesitás una respuesta más rápida.</p>
    </div>
    ${brandFooter(wa)}
  `);

  await Promise.all([
    send(ADMIN_EMAIL, `[Mader_Arte.dc] Nuevo presupuesto — ${quote.clientName}`, adminHtml, "quote-admin"),
    send(quote.clientEmail, "Recibimos tu solicitud de presupuesto — Mader_Arte.dc", clientHtml, "quote-client"),
  ]);
}

export async function sendQuoteStatusUpdate(quote: typeof quotesTable.$inferSelect) {
  const cfg = await getSettings();
  const wa = cfg?.whatsapp;

  const statusLabels: Record<string, { label: string; msg: string; color: string }> = {
    reviewing: { label: "En Revisión", msg: "Estamos analizando los detalles de tu solicitud.", color: "#2563eb" },
    quoted:    { label: "Presupuestado", msg: "Preparamos tu presupuesto. Pronto te enviamos los detalles.", color: "#7c3aed" },
    accepted:  { label: "Aprobado ✓", msg: "¡Excelente! Tu presupuesto fue aprobado. Coordinamos los próximos pasos.", color: "#16a34a" },
    rejected:  { label: "No aprobado", msg: "Lamentablemente no podemos avanzar con esta solicitud en este momento.", color: "#dc2626" },
    finished:  { label: "Finalizado", msg: "¡Tu proyecto fue completado! Gracias por confiar en Mader_Arte.dc.", color: "#059669" },
  };

  const info = statusLabels[quote.status] ?? { label: quote.status, msg: "Hay una actualización sobre tu solicitud.", color: "#C8602A" };

  const html = emailWrapper(`
    ${brandHeader("Actualización de tu Presupuesto")}
    <div style="padding:8px 32px 0;">
      <div style="background:${info.color};color:#fff;display:inline-block;padding:6px 14px;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:16px;">
        ${info.label}
      </div>
      <p style="font-size:14px;color:#444;">Hola ${escapeHtml(quote.clientName)}, ${info.msg}</p>
      ${quote.notes ? highlight(`<strong>Observaciones:</strong> ${escapeHtml(quote.notes)}`) : ""}
      <p style="font-size:13px;color:#666;margin-top:16px;">Si tenés dudas, contactanos por WhatsApp.</p>
    </div>
    ${brandFooter(wa)}
  `);

  await send(quote.clientEmail, `Tu presupuesto fue actualizado — ${info.label} — Mader_Arte.dc`, html, "quote-status");
}

export async function sendOrderNotification(order: typeof ordersTable.$inferSelect) {
  const cfg = await getSettings();
  const wa = cfg?.whatsapp;

  const adminHtml = emailWrapper(`
    ${brandHeader("Nuevo Pedido Recibido")}
    <div style="padding:8px 32px 0;">
      <p style="font-size:14px;color:#444;margin:0 0 4px;">Se recibió un nuevo pedido del catálogo.</p>
      <div style="font-family:monospace;font-size:20px;font-weight:700;color:#C8602A;margin-bottom:16px;">${order.orderNumber ?? `#${order.id}`}</div>
      ${infoTable([
        row("Cliente", escapeHtml(order.clientName)),
        row("Email", escapeHtml(order.clientEmail)),
        row("Teléfono", escapeHtml(order.clientPhone ?? "No especificado")),
        row("Producto", escapeHtml(order.productName)),
        row("Cantidad", String(order.quantity)),
        row("Método de pago", order.paymentMethod),
        row("Total", order.totalPrice ? `$${Number(order.totalPrice).toLocaleString("es-AR")}` : "—"),
      ].join(""))}
      ${order.notes ? highlight(`<strong>Notas:</strong> ${escapeHtml(order.notes)}`) : ""}
      <a href="${SITE_URL}/admin/pedidos" style="display:inline-block;margin-top:16px;background:#C8602A;color:#fff;padding:10px 20px;text-decoration:none;font-size:13px;font-weight:600;">Ver en el Panel Admin</a>
    </div>
    ${brandFooter(wa)}
  `);

  // Payment instructions for client
  let paymentHtml = "";
  if (order.paymentMethod === "transferencia" && cfg) {
    const hasBankInfo = cfg.bankAlias || cfg.bankCvu || cfg.bankCbu || cfg.bankName;
    if (hasBankInfo) {
      paymentHtml = `
        <div style="background:#f8f7f5;border:1px solid #e0ddd9;padding:20px;margin:20px 0;">
          <p style="margin:0 0 12px;font-weight:700;font-size:14px;color:#1a1a1a;">Datos para la Transferencia</p>
          ${cfg.bankName ? `<p style="margin:4px 0;font-size:13px;"><span style="color:#666;">Banco:</span> <strong>${cfg.bankName}</strong></p>` : ""}
          ${cfg.bankOwner ? `<p style="margin:4px 0;font-size:13px;"><span style="color:#666;">Titular:</span> <strong>${cfg.bankOwner}</strong></p>` : ""}
          ${cfg.bankAlias ? `<p style="margin:4px 0;font-size:13px;"><span style="color:#666;">Alias:</span> <strong>${cfg.bankAlias}</strong></p>` : ""}
          ${cfg.bankCvu ? `<p style="margin:4px 0;font-size:13px;font-family:monospace;"><span style="color:#666;">CVU:</span> ${cfg.bankCvu}</p>` : ""}
          ${cfg.bankCbu ? `<p style="margin:4px 0;font-size:13px;font-family:monospace;"><span style="color:#666;">CBU:</span> ${cfg.bankCbu}</p>` : ""}
          ${cfg.bankObservations ? `<p style="margin:8px 0 0;font-size:12px;color:#666;">${cfg.bankObservations}</p>` : ""}
        </div>
        <p style="font-size:13px;color:#666;">Una vez realizada la transferencia, podés enviarnos el comprobante para agilizar la confirmación.</p>
      `;
    }
  } else if (order.paymentMethod === "efectivo" && cfg?.cashPaymentText) {
    paymentHtml = highlight(cfg.cashPaymentText);
  }

  const clientHtml = emailWrapper(`
    ${brandHeader(`¡Tu pedido fue registrado!`)}
    <div style="padding:8px 32px 0;">
      <div style="font-family:monospace;font-size:24px;font-weight:700;color:#C8602A;margin-bottom:4px;">${order.orderNumber ?? `#${order.id}`}</div>
      <p style="font-size:13px;color:#666;margin:0 0 20px;">Guardá este número para cualquier consulta.</p>
      ${infoTable([
        row("Producto", escapeHtml(order.productName)),
        row("Cantidad", String(order.quantity)),
        row("Total", order.totalPrice ? `$${Number(order.totalPrice).toLocaleString("es-AR")}` : "A confirmar"),
        row("Pago", order.paymentMethod),
      ].join(""))}
      ${paymentHtml}
      <p style="font-size:14px;color:#444;margin-top:20px;">Nos contactaremos a la brevedad para coordinar los detalles. También podés escribirnos por WhatsApp.</p>
    </div>
    ${brandFooter(wa)}
  `);

  await Promise.all([
    send(ADMIN_EMAIL, `[Mader_Arte.dc] Nuevo pedido ${order.orderNumber ?? `#${order.id}`} — ${order.clientName}`, adminHtml, "order-admin"),
    send(order.clientEmail, `Tu pedido ${order.orderNumber ?? `#${order.id}`} fue registrado — Mader_Arte.dc`, clientHtml, "order-client"),
  ]);
}

export async function sendOrderStatusUpdate(order: typeof ordersTable.$inferSelect) {
  const cfg = await getSettings();
  const wa = cfg?.whatsapp;

  const statusInfo: Record<string, { label: string; msg: string; color: string }> = {
    approved:  { label: "Aprobado ✓", msg: "¡Tu pedido fue aprobado! Pronto nos comunicamos para coordinar la entrega.", color: "#16a34a" },
    rejected:  { label: "No aprobado", msg: "Lamentablemente no pudimos procesar tu pedido en este momento.", color: "#dc2626" },
    completed: { label: "Completado ✓", msg: "¡Tu pedido fue completado! Gracias por elegir Mader_Arte.dc.", color: "#059669" },
  };

  const info = statusInfo[order.status];
  if (!info) return; // Don't send email for "pending" status

  const html = emailWrapper(`
    ${brandHeader("Actualización de tu Pedido")}
    <div style="padding:8px 32px 0;">
      <div style="font-family:monospace;font-size:18px;font-weight:700;color:#C8602A;margin-bottom:12px;">${order.orderNumber ?? `#${order.id}`}</div>
      <div style="background:${info.color};color:#fff;display:inline-block;padding:6px 14px;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:16px;">${info.label}</div>
      <p style="font-size:14px;color:#444;">${info.msg}</p>
      ${order.adminNotes ? highlight(`<strong>Nota:</strong> ${escapeHtml(order.adminNotes)}`) : ""}
    </div>
    ${brandFooter(wa)}
  `);

  await send(order.clientEmail, `Tu pedido ${order.orderNumber ?? `#${order.id}`} — ${info.label} — Mader_Arte.dc`, html, "order-status");
}
