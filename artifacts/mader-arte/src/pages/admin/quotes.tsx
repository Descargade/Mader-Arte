import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import {
  useListQuotes,
  getListQuotesQueryKey,
  useUpdateQuote,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye, Mail, Phone } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { quoteStatusMap } from "@/lib/status-maps";

const statusOptions = Object.keys(quoteStatusMap);

export default function AdminQuotes() {
  const { data: quotes, isLoading } = useListQuotes({}, { query: { queryKey: getListQuotesQueryKey() } });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [selectedQuote, setSelectedQuote] = useState<{ id: number; clientName: string; clientEmail: string; clientPhone?: string | null; projectDescription: string; budget?: string | null; status: string; notes?: string | null; createdAt: string } | null>(null);
  const [internalNotes, setInternalNotes] = useState("");

  const updateMutation = useUpdateQuote({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey() });
        toast({ title: "Estado actualizado" });
      },
      onError: () => {
        toast({ title: "Error al actualizar el presupuesto", variant: "destructive" });
      },
    }
  });

  const handleStatusChange = (id: number, newStatus: string) => {
    updateMutation.mutate({ id, data: { status: newStatus } });
  };

  const handleSaveNotes = () => {
    if (selectedQuote) {
      updateMutation.mutate({ id: selectedQuote.id, data: { notes: internalNotes } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey() });
          toast({ title: "Notas guardadas" });
        }
      });
    }
  };

  const openDetails = (quote: NonNullable<typeof selectedQuote>) => {
    setSelectedQuote(quote);
    setInternalNotes(quote.notes || "");
  };

  return (
    <AdminLayout title="Presupuestos">
      <div className="mb-6">
        <p className="text-muted-foreground">Gestioná las solicitudes de presupuesto de tus clientes.</p>
      </div>

      <div className="bg-card border border-border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Proyecto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Detalles</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : quotes?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No hay presupuestos registrados.
                </TableCell>
              </TableRow>
            ) : (
              quotes?.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(quote.createdAt), "dd/MM/yyyy HH:mm")}
                  </TableCell>
                  <TableCell className="font-medium">{quote.clientName}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <a href={`mailto:${quote.clientEmail}`} className="hover:text-primary transition-colors flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {quote.clientEmail}
                      </a>
                      {quote.clientPhone && (
                        <a href={`tel:${quote.clientPhone}`} className="hover:text-primary transition-colors flex items-center gap-1 mt-1 text-muted-foreground">
                          <Phone className="w-3 h-3" /> {quote.clientPhone}
                        </a>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[250px] truncate" title={quote.projectDescription}>
                    {quote.projectDescription}
                  </TableCell>
                  <TableCell>
                    <Select 
                      defaultValue={quote.status} 
                      onValueChange={(val) => handleStatusChange(quote.id, val)}
                    >
                      <SelectTrigger className={cn("h-8 rounded-sm text-xs border w-[140px]", quoteStatusMap[quote.status]?.className)}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {quoteStatusMap[status]?.label ?? status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="rounded-none h-8" onClick={() => openDetails(quote)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Ver
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px] rounded-none border-border">
                        <DialogHeader>
                          <DialogTitle>Detalle de Solicitud #{quote.id}</DialogTitle>
                        </DialogHeader>
                        {selectedQuote && (
                          <div className="space-y-6 pt-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground mb-1">Cliente</p>
                                <p className="font-medium text-base">{selectedQuote.clientName}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">Fecha de Solicitud</p>
                                <p className="font-medium">{format(new Date(selectedQuote.createdAt), "dd/MM/yyyy HH:mm")}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">Email</p>
                                <a href={`mailto:${selectedQuote.clientEmail}`} className="text-primary hover:underline">{selectedQuote.clientEmail}</a>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">Teléfono</p>
                                <a href={`tel:${selectedQuote.clientPhone}`} className="text-primary hover:underline">{selectedQuote.clientPhone || "-"}</a>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">Presupuesto Estimado (Cliente)</p>
                                <p className="font-medium">{selectedQuote.budget || "No especificado"}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">Estado Actual</p>
                                <Badge variant="outline" className={cn("rounded-sm font-normal", quoteStatusMap[selectedQuote.status]?.className)}>
                                  {quoteStatusMap[selectedQuote.status]?.label}
                                </Badge>
                              </div>
                            </div>
                            
                            <div>
                              <p className="text-muted-foreground mb-2 text-sm">Descripción del Proyecto</p>
                              <div className="bg-muted p-4 text-sm whitespace-pre-wrap rounded-sm border border-border">
                                {selectedQuote.projectDescription}
                              </div>
                            </div>

                            <div>
                              <p className="text-muted-foreground mb-2 text-sm">Notas Internas (No visibles para el cliente)</p>
                              <Textarea 
                                placeholder="Escribí notas sobre este presupuesto..." 
                                className="min-h-[100px] rounded-none border-border focus-visible:border-primary"
                                value={internalNotes}
                                onChange={(e) => setInternalNotes(e.target.value)}
                              />
                              <div className="flex justify-end mt-2">
                                <Button size="sm" className="rounded-none bg-primary hover:bg-primary/90" onClick={handleSaveNotes}>
                                  Guardar Notas
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}
