import { useCreateQuote, getListQuotesQueryKey, useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Phone, Instagram, Clock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useState } from "react";

const formSchema = z.object({
  clientName: z.string().min(2, "Ingresá tu nombre"),
  clientLastName: z.string().optional(),
  clientEmail: z.string().email("Ingresá un email válido"),
  clientPhone: z.string().optional(),
  city: z.string().optional(),
  projectDescription: z.string().min(10, "Contanos más sobre tu proyecto"),
  dimensions: z.string().optional(),
  material: z.string().optional(),
  budget: z.string().optional(),
});

export default function Quote() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [submitted, setSubmitted] = useState(false);
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });

  const createQuote = useCreateQuote({
    mutation: {
      onSuccess: () => {
        setSubmitted(true);
        form.reset();
        queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey() });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Hubo un problema al enviar la solicitud. Intentá nuevamente.",
          variant: "destructive",
        });
      },
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientName: "",
      clientLastName: "",
      clientEmail: "",
      clientPhone: "",
      city: "",
      projectDescription: "",
      dimensions: "",
      material: "",
      budget: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createQuote.mutate({
      data: {
        clientName: values.clientName,
        clientLastName: values.clientLastName || null,
        clientEmail: values.clientEmail,
        clientPhone: values.clientPhone || null,
        city: values.city || null,
        projectDescription: values.projectDescription,
        dimensions: values.dimensions || null,
        material: values.material || null,
        budget: values.budget || null,
      },
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-secondary py-20 text-center">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="inline-flex items-center justify-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
            <div className="w-8 h-[2px] bg-primary" />
            Contacto
            <div className="w-8 h-[2px] bg-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6">
            Pedí tu <span className="italic font-serif text-primary">Presupuesto</span>
          </h1>
          <p className="text-lg text-white/70">
            Completá el formulario con los detalles de tu proyecto y nos contactaremos para asesorarte sin compromiso.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 max-w-6xl mx-auto">
          {/* Form */}
          <div className="lg:col-span-3">
            {submitted ? (
              <div className="bg-card border border-border p-12 text-center shadow-sm">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold mb-3">¡Solicitud enviada!</h2>
                <p className="text-muted-foreground mb-6">Nos pondremos en contacto con vos en un plazo de 24 a 48 horas hábiles.</p>
                <Button onClick={() => setSubmitted(false)} variant="outline" className="rounded-none">
                  Enviar otra consulta
                </Button>
              </div>
            ) : (
              <div className="bg-card border border-border p-8 md:p-12 shadow-sm">
                <h2 className="text-2xl font-bold mb-8">Detalles del Proyecto</h2>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Personal info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField control={form.control} name="clientName" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre *</FormLabel>
                          <FormControl>
                            <Input placeholder="Juan" className="h-12 bg-muted/50 rounded-none border-border/50 focus-visible:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="clientLastName" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Apellido</FormLabel>
                          <FormControl>
                            <Input placeholder="Pérez" className="h-12 bg-muted/50 rounded-none border-border/50 focus-visible:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField control={form.control} name="clientEmail" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input placeholder="juan@email.com" type="email" className="h-12 bg-muted/50 rounded-none border-border/50 focus-visible:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="clientPhone" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Teléfono</FormLabel>
                          <FormControl>
                            <Input placeholder="+54 9 2622..." className="h-12 bg-muted/50 rounded-none border-border/50 focus-visible:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField control={form.control} name="city" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ciudad</FormLabel>
                          <FormControl>
                            <Input placeholder="Mendoza" className="h-12 bg-muted/50 rounded-none border-border/50 focus-visible:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="budget" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Presupuesto Estimado</FormLabel>
                          <FormControl>
                            <Input placeholder="Ej: $500.000" className="h-12 bg-muted/50 rounded-none border-border/50 focus-visible:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <FormField control={form.control} name="projectDescription" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción del Proyecto *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Contanos qué tipo de mueble buscás, para qué espacio, estilo preferido..."
                            className="min-h-[120px] resize-y bg-muted/50 rounded-none border-border/50 focus-visible:border-primary"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField control={form.control} name="dimensions" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Medidas Aproximadas</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Ej: 2m de ancho x 2.4m de alto" className="min-h-[80px] bg-muted/50 rounded-none border-border/50 focus-visible:border-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="material" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Material Deseado</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-muted/50 rounded-none border-border/50 focus:border-primary">
                                <SelectValue placeholder="Seleccionar..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-none">
                              <SelectItem value="melamina">Melamina</SelectItem>
                              <SelectItem value="madera_maciza">Madera Maciza</SelectItem>
                              <SelectItem value="mdf_laqueado">MDF Laqueado</SelectItem>
                              <SelectItem value="combinacion">Combinación</SelectItem>
                              <SelectItem value="a_definir">A definir con asesor</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <Button
                      type="submit"
                      disabled={createQuote.isPending}
                      className="w-full h-14 text-base font-semibold bg-primary hover:bg-primary/90 text-white rounded-none"
                    >
                      {createQuote.isPending ? "Enviando..." : "Enviar Solicitud"}
                    </Button>
                  </form>
                </Form>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="bg-muted p-8">
              <h3 className="text-xl font-bold mb-8">Información de Contacto</h3>
              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-background flex items-center justify-center shrink-0 border border-border">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Taller / Showroom</h4>
                    <p className="text-muted-foreground text-sm">Valle de Uco, Mendoza<br />Argentina</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-background flex items-center justify-center shrink-0 border border-border">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Teléfono / WhatsApp</h4>
                    <p className="text-muted-foreground text-sm">{settings?.phone || "+54 9 2622 55-1234"}<br />{settings?.businessHours || "Lunes a Viernes 9:00 a 18:00hs"}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-background flex items-center justify-center shrink-0 border border-border">
                    <Instagram className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Instagram</h4>
                    <p className="text-muted-foreground text-sm">{settings?.instagram || "@mader_arte.dc"}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-background flex items-center justify-center shrink-0 border border-border">
                    <Clock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Tiempo de Respuesta</h4>
                    <p className="text-muted-foreground text-sm">Respondemos todas las solicitudes en 24 a 48 horas hábiles.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-secondary p-8 text-center">
              <p className="text-white/80 font-medium italic mb-4">¿Consulta rápida?</p>
              <Button asChild variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white rounded-none h-12">
                <a href={`https://wa.me/${settings?.whatsapp?.replace(/[^0-9]/g, "") ?? "5492622551234"}`} target="_blank" rel="noopener noreferrer">
                  Escribinos por WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
