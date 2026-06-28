import { useListServices, getListServicesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Hammer, Utensils, Shirt, Briefcase, Bath, Layers, Sofa, Package, BookOpen, Sparkles
} from "lucide-react";

const ICONS: Record<string, React.ElementType> = {
  kitchen: Utensils, cocina: Utensils, utensils: Utensils,
  wardrobe: Shirt, placard: Shirt, shirt: Shirt,
  office: Briefcase, oficina: Briefcase, briefcase: Briefcase,
  bathroom: Bath, bano: Bath, bath: Bath,
  living: Sofa, sofa: Sofa,
  custom: Package, mueble: Package,
  book: BookOpen, biblioteca: BookOpen,
  design: Sparkles, diseno: Sparkles,
  tool: Hammer, hammer: Hammer,
};

const DEFAULT_SERVICES = [
  { id: 1, title: "Cocinas a Medida", description: "Diseñamos y fabricamos cocinas integrales con materiales de primera calidad. Desde muebles bajos y altos hasta islas centrales, adaptamos cada detalle a tu espacio.", icon: "kitchen", sortOrder: 0 },
  { id: 2, title: "Placares y Vestidores", description: "Organizá tu hogar con placares y vestidores diseñados para maximizar el espacio. Cajones soft-close, iluminación interior, divisores y más.", icon: "wardrobe", sortOrder: 1 },
  { id: 3, title: "Living y Comedor", description: "Mesas, sillas, bibliotecas, aparadores y muebles de tv a medida para complementar tus espacios sociales con estilo y funcionalidad.", icon: "living", sortOrder: 2 },
  { id: 4, title: "Espacios de Trabajo", description: "Escritorios, estanterías, muebles de archivo y oficinas completas diseñadas para mejorar tu productividad y ambiente laboral.", icon: "office", sortOrder: 3 },
  { id: 5, title: "Baños y Vanitorios", description: "Muebles de baño personalizados: vanitorios, mesas de baño, gabinetes y soluciones de almacenamiento en diferentes materiales y acabados.", icon: "bathroom", sortOrder: 4 },
  { id: 6, title: "Proyectos Comerciales", description: "Locales, restaurantes, hoteles y oficinas. Ejecutamos proyectos comerciales de cualquier escala con eficiencia y calidad premium.", icon: "tool", sortOrder: 5 },
];

function getIcon(iconName: string) {
  const key = iconName.toLowerCase();
  for (const [k, Component] of Object.entries(ICONS)) {
    if (key.includes(k)) return Component;
  }
  return Hammer;
}

export default function Services() {
  const { data: services } = useListServices({ query: { queryKey: getListServicesQueryKey() } });

  const displayed = (services && services.length > 0) ? services : DEFAULT_SERVICES;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-secondary py-20 text-center">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="inline-flex items-center justify-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
            <div className="w-8 h-[2px] bg-primary" />Servicios<div className="w-8 h-[2px] bg-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6">
            Qué <span className="italic font-serif text-primary">Hacemos</span>
          </h1>
          <p className="text-lg text-white/70 max-w-2xl mx-auto">
            Fabricamos muebles a medida con materiales premium. Cada proyecto es único y adaptado a las necesidades de nuestros clientes.
          </p>
        </div>
      </div>

      {/* Services grid */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((service) => {
            const Icon = getIcon(service.icon);
            return (
              <div key={service.id}
                className="group bg-card border border-border p-8 hover:border-primary/50 transition-all duration-300 flex flex-col">
                <div className="w-12 h-12 bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-3 tracking-tight">{service.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed flex-1">{service.description}</p>
              </div>
            );
          })}
        </div>

        {/* How we work */}
        <div className="mt-24">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
              <div className="w-8 h-[2px] bg-primary" />Proceso<div className="w-8 h-[2px] bg-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Cómo Trabajamos</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-0">
            {[
              { num: "01", title: "Consulta", desc: "Nos contás tu idea o necesidad. Podés hacerlo por WhatsApp, teléfono o completando el formulario de presupuesto." },
              { num: "02", title: "Diseño", desc: "Elaboramos una propuesta con medidas, materiales y presupuesto adaptado a tu espacio y presupuesto." },
              { num: "03", title: "Fabricación", desc: "Con tu aprobación comenzamos la fabricación en nuestro taller. Usamos materiales de primera calidad." },
              { num: "04", title: "Entrega", desc: "Coordinamos la entrega e instalación. Supervisamos cada detalle hasta que quedés completamente satisfecho." },
            ].map((step, i) => (
              <div key={i} className={cn("p-8 border border-border relative", i > 0 && "md:border-l-0")}>
                <div className="text-4xl font-bold text-primary/20 mb-4">{step.num}</div>
                <h3 className="text-base font-semibold mb-3">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 bg-secondary p-12 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">¿Tenés un proyecto en mente?</h3>
          <p className="text-white/70 mb-8 max-w-lg mx-auto">
            Contactanos y te asesoramos sin compromiso. Fabricamos lo que necesitás.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/presupuesto">
              <Button className="bg-primary hover:bg-primary/90 text-white rounded-none px-8 h-12 font-semibold">
                Pedí tu Presupuesto
              </Button>
            </Link>
            <Link href="/productos">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 rounded-none px-8 h-12">
                Ver Catálogo
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
