import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { MessageCircle, PencilRuler, Medal, CalendarCheck, Handshake, ArrowRight } from "lucide-react";
import { useListProjects, getListProjectsQueryKey, useGetSettings, getGetSettingsQueryKey, useListCategories, getListCategoriesQueryKey, useListMaterials, getListMaterialsQueryKey } from "@workspace/api-client-react";

export default function Home() {
  const { data: projects } = useListProjects({ featured: true }, { query: { queryKey: getListProjectsQueryKey({ featured: true }) } });
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const { data: categories } = useListCategories({ query: { queryKey: getListCategoriesQueryKey() } });
  const { data: materials } = useListMaterials({ query: { queryKey: getListMaterialsQueryKey() } });

  const whatsappNumber = settings?.whatsapp?.replace(/[^0-9]/g, "") ?? "5492622551234";

  const defaultProjects = [
    { title: "Cocinas a Medida", category: "Cocinas", imageUrl: "/images/project-kitchen.png" },
    { title: "Placares y Vestidores", category: "Placares", imageUrl: "/images/project-wardrobe.png" },
    { title: "Muebles de TV", category: "Muebles a Medida", imageUrl: "/images/project-tv.png" },
    { title: "Vanitorys", category: "Otros Proyectos", imageUrl: "/images/project-vanity.png" }
  ];

  const displayProjects = projects && projects.length > 0 ? projects.slice(0, 4) : defaultProjects;

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] md:min-h-screen flex items-center overflow-hidden pb-16 md:pb-24">
        {/* Background image - full right side */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/hero.png" 
            alt="Mader_Arte.dc Carpintería a Medida" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent md:w-[55%]" />
        </div>

        {/* Content */}
        <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center pt-24 md:pt-32 pb-16 md:pb-24">
          <div className="w-full md:w-[50%] lg:w-[45%] flex flex-col justify-center">
            {/* Subtitle */}
            <div className="inline-flex items-center gap-2.5 mb-5 md:mb-6">
              <div className="w-8 h-[2px] bg-primary" />
              <span className="text-primary font-semibold tracking-widest text-[11px] md:text-xs uppercase">
                Carpintería a Medida
              </span>
            </div>
            
            {/* Title */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.05] mb-5 md:mb-6">
              Diseñamos y{" "}
              <br className="hidden sm:block" />
              creamos{" "}
              <br className="hidden sm:block" />
              espacios{" "}
              <br className="hidden sm:block" />
              que te representan
            </h1>
            
            {/* Description */}
            <p className="text-sm sm:text-base md:text-lg text-white/70 mb-8 md:mb-10 max-w-md leading-relaxed">
              {settings?.heroSubtitle || "Muebles a medida con calidad, diseño y funcionalidad. Transformamos tus ideas en proyectos únicos."}
            </p>
            
            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <Button asChild className="bg-primary hover:bg-primary/90 text-white font-semibold px-6 md:px-8 h-12 md:h-14 text-xs md:text-sm rounded-none tracking-wider uppercase">
                <Link href="/proyectos">Conocé Nuestros Trabajos</Link>
              </Button>
              <Button asChild variant="outline" className="border-white/30 hover:bg-white/10 text-white font-semibold px-6 md:px-8 h-12 md:h-14 text-xs md:text-sm rounded-none tracking-wider uppercase gap-2">
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="w-4 h-4 md:w-5 md:h-5" />
                  Contactanos
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Strip */}
      <section className="bg-secondary text-secondary-foreground py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-6">
            {[
              { icon: PencilRuler, title: "Diseño a Medida", desc: "Proyectos personalizados que se adaptan a vos y a tu espacio." },
              { icon: Medal, title: "Calidad Premium", desc: "Usamos materiales de primera línea y herrajes de calidad." },
              { icon: CalendarCheck, title: "Cumplimos Plazos", desc: "Nos comprometemos con tiempos de entrega reales." },
              { icon: Handshake, title: "Asesoramiento", desc: "Te acompañamos en todo el proceso, de principio a fin." },
            ].map((benefit, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3 md:gap-4">
                <div className="w-16 h-16 flex items-center justify-center shrink-0">
                  <benefit.icon className="w-10 h-10 text-primary" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-bold text-sm md:text-base tracking-wider uppercase text-white mb-1.5">{benefit.title}</h3>
                  <p className="text-white/60 text-xs md:text-sm leading-relaxed max-w-[220px]">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      {categories && categories.length > 0 && (
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
                  <div className="w-8 h-[2px] bg-primary" />
                  Categorías
                </div>
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                  Explorá por <span className="italic font-serif text-primary">Categoría</span>
                </h2>
              </div>
              <Link href="/productos" className="inline-flex items-center gap-2 text-foreground font-semibold hover:text-primary transition-colors group">
                Ver catálogo completo
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1 text-primary" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/productos?category=${category.slug}`}
                  className="group block relative overflow-hidden bg-muted aspect-[4/3] rounded-none"
                >
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                      <span className="text-4xl font-bold text-primary/20">{category.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-0 left-0 w-full p-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <h3 className="text-2xl font-bold text-white mb-2">{category.name}</h3>
                    {category.description && (
                      <p className="text-white/70 text-sm line-clamp-2">{category.description}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Projects Grid */}
      <section id="proyectos" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
                <div className="w-8 h-[2px] bg-primary" />
                Portfolio
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                Nuestros <span className="italic font-serif text-primary">Proyectos</span>
              </h2>
            </div>
            <Link href="/proyectos" className="inline-flex items-center gap-2 text-foreground font-semibold hover:text-primary transition-colors group">
              Ver todos los proyectos 
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1 text-primary" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayProjects.map((project, i) => (
              <Link key={i} href="/proyectos" className="group block relative overflow-hidden bg-muted aspect-[4/3]">
                <img 
                  src={project.imageUrl ?? ""} 
                  alt={project.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 w-full p-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <p className="text-primary font-medium text-sm uppercase tracking-wider mb-2">{project.category}</p>
                  <h3 className="text-2xl font-bold text-white">{project.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Materials Section */}
      <section id="materiales" className="py-20 md:py-28 relative overflow-hidden" style={{ backgroundImage: "url('/images/mat-wood.png')", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="absolute inset-0 bg-black/70" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            {/* Left: Text */}
            <div className="w-full lg:w-[40%] text-white">
              <div className="inline-flex items-center gap-2 text-primary font-semibold tracking-wider text-xs uppercase mb-4">
                <div className="w-8 h-[2px] bg-primary" />
                Materiales de Calidad
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-6">
                Trabajamos con los mejores materiales
              </h2>
              <p className="text-white/70 text-base md:text-lg leading-relaxed mb-8">
                Seleccionamos cada material para garantizar resistencia, estética y durabilidad en todos nuestros trabajos.
              </p>
              <Button asChild className="bg-primary hover:bg-primary/90 text-white font-semibold px-8 h-12 rounded-none text-sm tracking-wider uppercase">
                <Link href="/productos">Conocé Más</Link>
              </Button>
            </div>

            {/* Right: Materials */}
            <div className="w-full lg:w-[60%] grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {(materials && materials.length > 0 ? materials : [
                { name: "Melamina", description: "Variedad de colores y texturas.", imageUrl: "/images/mat-wood.png" },
                { name: "Maderas Macizas", description: "Calidez y resistencia natural.", imageUrl: "/images/mat-wood.png" },
                { name: "MDF Laqueado", description: "Terminaciones suaves y modernas.", imageUrl: "/images/mat-mdf.png" },
                { name: "Herrajes Premium", description: "Calidad y durabilidad en cada detalle.", imageUrl: "/images/mat-hardware.png" }
              ]).map((mat, i) => (
                <div key={i} className="flex flex-col items-center gap-4 group">
                  <div className="w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40 rounded-full overflow-hidden border-2 border-white/20 group-hover:border-primary transition-all duration-500 shadow-lg">
                    <img src={mat.imageUrl || "/images/mat-wood.png"} alt={mat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  </div>
                  <div className="text-center">
                    <h4 className="font-bold text-white text-xs md:text-sm tracking-wider uppercase mb-1">{mat.name}</h4>
                    <p className="text-white/50 text-[10px] md:text-xs leading-relaxed">{mat.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contacto" className="py-32 bg-background relative border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-8">
              Contanos tu <span className="italic font-serif text-primary">idea</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
              Estamos listos para transformar tu espacio. Solicitá tu presupuesto sin cargo o visitanos en nuestro taller.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-10 h-16 text-lg rounded-none shadow-xl">
                <Link href="/presupuesto">Pedí tu Presupuesto</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-2 border-primary text-primary hover:bg-primary hover:text-white font-semibold px-10 h-16 text-lg rounded-none transition-colors">
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3">
                  <MessageCircle className="w-6 h-6" />
                  <span>WhatsApp</span>
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
