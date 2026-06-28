import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useListOrders, useGetOrder, useUpdateOrder,
  getListOrdersQueryKey, getGetOrderQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { orderStatusMap, receiptStatusMap } from "@/lib/status-maps";

const FILTERS = ["all", "pending", "approved", "rejected", "completed"];

export default function AdminOrders() {
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [newReceiptStatus, setNewReceiptStatus] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useListOrders(
    filter === "all" ? {} : { status: filter },
    { query: { queryKey: getListOrdersQueryKey(filter === "all" ? {} : { status: filter }) } }
  );
  const { data: selectedOrder } = useGetOrder(
    selectedId!,
    { query: { queryKey: getGetOrderQueryKey(selectedId!), enabled: selectedId !== null } }
  );

  const updateMutation = useUpdateOrder({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetOrderQueryKey(selectedId!) });
        toast({ title: "Pedido actualizado" });
        setSelectedId(null);
      },
      onError: () => {
        toast({ title: "Error al actualizar el pedido", variant: "destructive" });
      },
    },
  });

  const handleSelect = (order: { id: number; status: string; adminNotes?: string | null; receiptStatus: string }) => {
    setSelectedId(order.id);
    setNewStatus(order.status);
    setAdminNotes(order.adminNotes ?? "");
    setNewReceiptStatus(order.receiptStatus);
  };

  const handleSave = () => {
    if (!selectedId) return;
    updateMutation.mutate({ id: selectedId, data: { status: newStatus, adminNotes: adminNotes || null, receiptStatus: newReceiptStatus } });
  };

  return (
    <AdminLayout title="Pedidos">
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn("px-4 py-1.5 text-sm border transition-colors",
              filter === f ? "bg-primary text-white border-primary" : "border-border text-muted-foreground hover:border-foreground hover:text-foreground")}>
            {f === "all" ? "Todos" : orderStatusMap[f]?.label}
          </button>
        ))}
      </div>

      <div className="border border-border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Pedido</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Producto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Comprobante</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead className="text-right">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : orders?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">No hay pedidos.</TableCell>
              </TableRow>
            ) : (
              orders?.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">{order.orderNumber ?? `#${order.id}`}</TableCell>
                  <TableCell>
                    <div className="font-medium text-sm">{order.clientName}</div>
                    <div className="text-xs text-muted-foreground">{order.clientEmail}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{order.productName}</div>
                    <div className="text-xs text-muted-foreground">x{order.quantity}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("rounded-none text-[11px]", orderStatusMap[order.status]?.className)}>
                      {orderStatusMap[order.status]?.label ?? order.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("rounded-none text-[10px]", receiptStatusMap[order.receiptStatus]?.className ?? receiptStatusMap.awaiting?.className)}>
                      {receiptStatusMap[order.receiptStatus]?.label ?? order.receiptStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString("es-AR")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" className="rounded-none h-7 text-xs" onClick={() => handleSelect(order)}>
                      Gestionar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={selectedId !== null} onOpenChange={open => { if (!open) setSelectedId(null); }}>
        <DialogContent className="sm:max-w-md rounded-none border-border max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedOrder?.orderNumber ?? "Pedido"} — {selectedOrder?.productName}
            </DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 pt-1">
              <div className="bg-muted/30 p-4 grid grid-cols-2 gap-2 text-sm border border-border">
                {[
                  ["Cliente", selectedOrder.clientName],
                  ["Email", selectedOrder.clientEmail],
                  ["Teléfono", selectedOrder.clientPhone ?? "—"],
                  ["Ciudad", selectedOrder.city ?? "—"],
                  ["Producto", selectedOrder.productName],
                  ["Cantidad", String(selectedOrder.quantity)],
                  ["Pago", selectedOrder.paymentMethod],
                  ["Total", selectedOrder.totalPrice ? `$${Number(selectedOrder.totalPrice).toLocaleString("es-AR")}` : "—"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span className="text-muted-foreground text-xs">{label}</span>
                    <p className="font-medium">{value}</p>
                  </div>
                ))}
                {selectedOrder.notes && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground text-xs">Notas cliente</span>
                    <p>{selectedOrder.notes}</p>
                  </div>
                )}
              </div>

              {selectedOrder.receiptUrl && (
                <div className="border border-border p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Comprobante adjunto</p>
                    <Badge variant="outline" className={cn("rounded-none text-[10px] mt-1", receiptStatusMap[selectedOrder.receiptStatus]?.className)}>
                      {receiptStatusMap[selectedOrder.receiptStatus]?.label ?? selectedOrder.receiptStatus}
                    </Badge>
                  </div>
                  <a href={selectedOrder.receiptUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="rounded-none h-8 gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5" /> Ver
                    </Button>
                  </a>
                </div>
              )}

              {selectedOrder.receiptUrl && (
                <div>
                  <Label>Estado del comprobante</Label>
                  <Select value={newReceiptStatus} onValueChange={setNewReceiptStatus}>
                    <SelectTrigger className="rounded-none mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-none">
                      <SelectItem value="submitted">Comprobante enviado</SelectItem>
                      <SelectItem value="verifying">Verificando</SelectItem>
                      <SelectItem value="confirmed">Confirmado</SelectItem>
                      <SelectItem value="rejected">Rechazado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label>Estado del pedido</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="rounded-none mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-none">
                    <SelectItem value="pending">Pendiente</SelectItem>
                    <SelectItem value="approved">Aprobado</SelectItem>
                    <SelectItem value="rejected">Rechazado</SelectItem>
                    <SelectItem value="completed">Completado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Notas del administrador</Label>
                <Textarea className="rounded-none mt-1 min-h-[70px]" placeholder="Observaciones internas..."
                  value={adminNotes} onChange={e => setAdminNotes(e.target.value)} />
              </div>

              <div className="flex gap-2 pt-1">
                <Button variant="outline" className="rounded-none flex-1" onClick={() => setSelectedId(null)}>Cancelar</Button>
                <Button className="rounded-none flex-1 bg-primary text-white hover:bg-primary/90"
                  onClick={handleSave} disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
