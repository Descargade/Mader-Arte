import { AdminLayout } from "@/components/admin/admin-layout";
import { useState, useEffect, useRef } from "react";
import {
  useListServices,
  useCreateService,
  useUpdateService,
  useDeleteService,
  getListServicesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, GripVertical, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useForm } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Hammer, Utensils, Shirt, Briefcase, Bath, Sofa, Package, BookOpen, Sparkles
} from "lucide-react";

const ICON_OPTIONS = [
  { value: "kitchen", label: "Cocina", Icon: Utensils },
  { value: "wardrobe", label: "Placard", Icon: Shirt },
  { value: "living", label: "Living", Icon: Sofa },
  { value: "office", label: "Oficina", Icon: Briefcase },
  { value: "bathroom", label: "Baño", Icon: Bath },
  { value: "custom", label: "Mueble", Icon: Package },
  { value: "book", label: "Biblioteca", Icon: BookOpen },
  { value: "design", label: "Diseño", Icon: Sparkles },
  { value: "tool", label: "Herramientas", Icon: Hammer },
];

const DEFAULT_SERVICES = [
  { title: "Cocinas a Medida", description: "Diseñamos y fabricamos cocinas integrales con materiales de primera calidad. Desde muebles bajos y altos hasta islas centrales, adaptamos cada detalle a tu espacio.", icon: "kitchen", sortOrder: 0 },
  { title: "Placares y Vestidores", description: "Organizá tu hogar con placares y vestidores diseñados para maximizar el espacio. Cajones soft-close, iluminación interior, divisores y más.", icon: "wardrobe", sortOrder: 1 },
  { title: "Living y Comedor", description: "Mesas, sillas, bibliotecas, aparadores y muebles de tv a medida para complementar tus espacios sociales con estilo y funcionalidad.", icon: "living", sortOrder: 2 },
  { title: "Espacios de Trabajo", description: "Escritorios, estanterías, muebles de archivo y oficinas completas diseñadas para mejorar tu productividad y ambiente laboral.", icon: "office", sortOrder: 3 },
  { title: "Baños y Vanitorios", description: "Muebles de baño personalizados: vanitorios, mesas de baño, gabinetes y soluciones de almacenamiento en diferentes materiales y acabados.", icon: "bathroom", sortOrder: 4 },
  { title: "Proyectos Comerciales", description: "Locales, restaurantes, hoteles y oficinas. Ejecutamos proyectos comerciales de cualquier escala con eficiencia y calidad premium.", icon: "tool", sortOrder: 5 },
];

const formSchema = z.object({
  title: z.string().min(2, "El título es requerido"),
  description: z.string().min(2, "La descripción es requerida"),
  icon: z.string().min(1, "El icono es requerido"),
  sortOrder: z.coerce.number().default(0),
});

export default function AdminServices() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<{ id: number; title: string; description: string; icon: string; sortOrder: number } | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const hasSeeded = useRef(false);

  const { data: services, isLoading } = useListServices({ query: { queryKey: getListServicesQueryKey() } });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && services && services.length === 0 && !hasSeeded.current) {
      hasSeeded.current = true;
      setIsSeeding(true);

      const seedAll = async () => {
        for (const svc of DEFAULT_SERVICES) {
          await new Promise((resolve) => setTimeout(resolve, 200));
          await fetch("/api/services", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(svc),
          });
        }
        queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
        setIsSeeding(false);
        toast({ title: "Servicios por defecto cargados" });
      };

      seedAll().catch(() => setIsSeeding(false));
    }
  }, [isLoading, services, queryClient, toast]);

  const createMutation = useCreateService({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
        toast({ title: "Servicio creado exitosamente" });
        setIsDialogOpen(false);
      },
      onError: () => {
        toast({ title: "Error al crear el servicio", variant: "destructive" });
      },
    }
  });

  const updateMutation = useUpdateService({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
        toast({ title: "Servicio actualizado exitosamente" });
        setIsDialogOpen(false);
      },
      onError: () => {
        toast({ title: "Error al actualizar el servicio", variant: "destructive" });
      },
    }
  });

  const deleteMutation = useDeleteService({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
        toast({ title: "Servicio eliminado" });
      },
      onError: () => {
        toast({ title: "Error al eliminar el servicio", variant: "destructive" });
      },
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      icon: "tool",
      sortOrder: 0,
    },
  });

  const handleOpenDialog = (service?: typeof editingService) => {
    if (service) {
      setEditingService(service);
      form.reset({
        title: service.title,
        description: service.description,
        icon: service.icon,
        sortOrder: service.sortOrder,
      });
    } else {
      setEditingService(null);
      form.reset({
        title: "",
        description: "",
        icon: "tool",
        sortOrder: services?.length ?? 0,
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (editingService) {
      updateMutation.mutate({ id: editingService.id, data: values });
    } else {
      createMutation.mutate({ data: values });
    }
  };

  const getIconComponent = (iconName: string) => {
    const found = ICON_OPTIONS.find((opt) => opt.value === iconName);
    return found ? found.Icon : Hammer;
  };

  return (
    <AdminLayout title="Servicios">
      <div className="flex justify-between items-center mb-6">
        <p className="text-muted-foreground">
          {isSeeding
            ? "Cargando servicios por defecto..."
            : "Gestioná los servicios que aparecen en la página de servicios."
          }
        </p>
        <Button onClick={() => handleOpenDialog()} disabled={isSeeding} className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90">
          {isSeeding ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}
          {isSeeding ? "Cargando..." : "Nuevo Servicio"}
        </Button>
      </div>

      <div className="bg-card border border-border shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Icono</TableHead>
              <TableHead>Título</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="w-[80px]">Orden</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading || isSeeding ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : services?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No hay servicios registrados.
                </TableCell>
              </TableRow>
            ) : (
              services?.map((service) => {
                const Icon = getIconComponent(service.icon);
                return (
                  <TableRow key={service.id}>
                    <TableCell>
                      <div className="w-10 h-10 bg-primary/10 flex items-center justify-center rounded">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{service.title}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[300px] truncate">{service.description}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground">
                        <GripVertical className="w-3 h-3" />
                        {service.sortOrder}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="icon" className="rounded-none h-8 w-8" onClick={() => handleOpenDialog(service)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon" className="rounded-none h-8 w-8">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-none border-border">
                            <AlertDialogHeader>
                              <AlertDialogTitle>¿Eliminar servicio?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer. El servicio desaparecerá de la página de servicios.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-none">Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteMutation.mutate({ id: service.id })}
                                className="rounded-none bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto rounded-none border-border">
          <DialogHeader>
            <DialogTitle>{editingService ? "Editar Servicio" : "Nuevo Servicio"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título *</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Cocinas a Medida" className="rounded-none" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción *</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Ej: Diseñamos y fabricamos cocinas integrales..." className="rounded-none min-h-[80px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icono *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-none">
                          <SelectValue placeholder="Seleccionar icono" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="rounded-none">
                        {ICON_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value} className="rounded-none">
                            <div className="flex items-center gap-2">
                              <opt.Icon className="w-4 h-4" />
                              {opt.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sortOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Orden de aparición</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" className="rounded-none w-1/3" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4 gap-2">
                <Button type="button" variant="outline" className="rounded-none" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="rounded-none bg-primary hover:bg-primary/90" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingService ? "Guardar Cambios" : "Crear Servicio"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
