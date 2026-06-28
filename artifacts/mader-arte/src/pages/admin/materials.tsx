import { AdminLayout } from "@/components/admin/admin-layout";
import { useState, useEffect, useRef } from "react";
import {
  useListMaterials,
  useCreateMaterial,
  useUpdateMaterial,
  useDeleteMaterial,
  getListMaterialsQueryKey,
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
import { ImageUpload } from "@/components/admin/image-upload";

const MAX_MATERIALS = 4;

const defaultMaterials = [
  { name: "Melamina", description: "Variedad de colores y texturas.", imageUrl: "/images/mat-wood.png", sortOrder: 0 },
  { name: "Maderas Macizas", description: "Calidez y resistencia natural.", imageUrl: "/images/mat-wood.png", sortOrder: 1 },
  { name: "MDF Laqueado", description: "Terminaciones suaves y modernas.", imageUrl: "/images/mat-mdf.png", sortOrder: 2 },
  { name: "Herrajes Premium", description: "Calidad y durabilidad en cada detalle.", imageUrl: "/images/mat-hardware.png", sortOrder: 3 },
];

const formSchema = z.object({
  name: z.string().min(2, "El nombre es requerido"),
  description: z.string().min(2, "La descripción es requerida"),
  imageUrl: z.string().optional().or(z.literal("")),
  sortOrder: z.coerce.number().default(0),
});

export default function AdminMaterials() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<{ id: number; name: string; description: string; imageUrl?: string | null; sortOrder: number } | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const hasSeeded = useRef(false);

  const { data: materials, isLoading } = useListMaterials({ query: { queryKey: getListMaterialsQueryKey() } });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && materials && materials.length === 0 && !hasSeeded.current) {
      hasSeeded.current = true;
      setIsSeeding(true);

      const seedAll = async () => {
        for (const mat of defaultMaterials) {
          await new Promise((resolve) => setTimeout(resolve, 200));
          await fetch("/api/materials", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(mat),
          });
        }
        queryClient.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
        setIsSeeding(false);
        toast({ title: "Materiales por defecto cargados" });
      };

      seedAll().catch(() => setIsSeeding(false));
    }
  }, [isLoading, materials, queryClient, toast]);

  const createMutation = useCreateMaterial({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
        toast({ title: "Material creado exitosamente" });
        setIsDialogOpen(false);
      },
      onError: () => {
        toast({ title: "Error al crear el material", variant: "destructive" });
      },
    }
  });

  const updateMutation = useUpdateMaterial({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
        toast({ title: "Material actualizado exitosamente" });
        setIsDialogOpen(false);
      },
      onError: () => {
        toast({ title: "Error al actualizar el material", variant: "destructive" });
      },
    }
  });

  const deleteMutation = useDeleteMaterial({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMaterialsQueryKey() });
        toast({ title: "Material eliminado" });
      },
      onError: () => {
        toast({ title: "Error al eliminar el material", variant: "destructive" });
      },
    }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      imageUrl: "",
      sortOrder: 0,
    },
  });

  const handleOpenDialog = (material?: typeof editingMaterial) => {
    if (material) {
      setEditingMaterial(material);
      form.reset({
        name: material.name,
        description: material.description,
        imageUrl: material.imageUrl || "",
        sortOrder: material.sortOrder,
      });
    } else {
      setEditingMaterial(null);
      form.reset({
        name: "",
        description: "",
        imageUrl: "",
        sortOrder: materials?.length ?? 0,
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const payload = {
      ...values,
      imageUrl: values.imageUrl || undefined,
    };

    if (editingMaterial) {
      updateMutation.mutate({ id: editingMaterial.id, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  return (
    <AdminLayout title="Materiales">
      <div className="flex justify-between items-center mb-6">
        <p className="text-muted-foreground">
          {isSeeding
            ? "Cargando materiales por defecto..."
            : materials && materials.length >= MAX_MATERIALS
              ? `Máximo ${MAX_MATERIALS} materiales para mantener el diseño.`
              : "Gestioná los materiales que aparecen en la página principal."
          }
        </p>
        <Button
          onClick={() => handleOpenDialog()}
          disabled={isSeeding || (materials?.length ?? 0) >= MAX_MATERIALS}
          className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {isSeeding ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}
          {isSeeding ? "Cargando..." : "Nuevo Material"}
        </Button>
      </div>

      <div className="bg-card border border-border shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Imagen</TableHead>
              <TableHead>Nombre</TableHead>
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
            ) : materials?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No hay materiales registrados.
                </TableCell>
              </TableRow>
            ) : (
              materials?.map((material) => (
                <TableRow key={material.id}>
                  <TableCell>
                    {material.imageUrl ? (
                      <div className="w-12 h-12 bg-muted relative border border-border">
                        <img src={material.imageUrl} alt={material.name} className="w-full h-full object-cover rounded-full" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-muted flex items-center justify-center text-xs text-muted-foreground border border-border rounded-full">
                        N/A
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{material.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[250px] truncate">{material.description}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1 text-muted-foreground">
                      <GripVertical className="w-3 h-3" />
                      {material.sortOrder}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="icon" className="rounded-none h-8 w-8" onClick={() => handleOpenDialog(material)}>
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
                            <AlertDialogTitle>¿Eliminar material?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. El material desaparecerá de la página principal.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="rounded-none">Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteMutation.mutate({ id: material.id })}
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
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto rounded-none border-border">
          <DialogHeader>
            <DialogTitle>{editingMaterial ? "Editar Material" : "Nuevo Material"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre *</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Melamina" className="rounded-none" {...field} />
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
                      <Textarea placeholder="Ej: Variedad de colores y texturas" className="rounded-none min-h-[80px]" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Imagen del material</FormLabel>
                    <FormControl>
                      <ImageUpload
                        value={field.value || ""}
                        onChange={field.onChange}
                        onClear={() => field.onChange("")}
                      />
                    </FormControl>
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
                  {editingMaterial ? "Guardar Cambios" : "Crear Material"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
