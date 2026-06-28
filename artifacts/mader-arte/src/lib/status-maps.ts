export const quoteStatusMap: Record<string, { label: string; className: string }> = {
  pending:   { label: "Pendiente",     className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  reviewing: { label: "En Revisión",   className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  quoted:    { label: "Presupuestado", className: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
  accepted:  { label: "Aceptado",      className: "bg-green-500/10 text-green-600 border-green-500/20" },
  rejected:  { label: "Rechazado",     className: "bg-red-500/10 text-red-600 border-red-500/20" },
};

export const orderStatusMap: Record<string, { label: string; className: string }> = {
  pending:   { label: "Pendiente",  className: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  approved:  { label: "Aprobado",   className: "bg-green-500/10 text-green-600 border-green-500/20" },
  rejected:  { label: "Rechazado",  className: "bg-red-500/10 text-red-600 border-red-500/20" },
  completed: { label: "Completado", className: "bg-gray-500/10 text-gray-500 border-gray-500/20" },
};

export const productStatusMap: Record<string, { label: string; className: string }> = {
  active:       { label: "Activo",   className: "bg-green-500/10 text-green-600 border-green-500/20" },
  inactive:     { label: "Inactivo", className: "bg-red-500/10 text-red-600 border-red-500/20" },
  out_of_stock: { label: "Agotado",  className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  sold:         { label: "Vendido",  className: "bg-gray-500/10 text-gray-600 border-gray-500/20" },
};

export const receiptStatusMap: Record<string, { label: string; className: string }> = {
  awaiting:  { label: "Sin comprobante",    className: "bg-gray-100 text-gray-500 border-gray-200" },
  submitted: { label: "Comprobante enviado", className: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  verifying: { label: "Verificando",         className: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20" },
  confirmed: { label: "Confirmado",          className: "bg-green-500/10 text-green-600 border-green-500/20" },
  rejected:  { label: "Rechazado",           className: "bg-red-500/10 text-red-600 border-red-500/20" },
};
