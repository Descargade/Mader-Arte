import { useListProjects, getListProjectsQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const categories = ["Todos", "Cocinas", "Placares", "Muebles a Medida", "Otros Proyectos"];

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const { data: projects, isLoading } = useListProjects(
    activeCategory !== "Todos" ? { category: activeCategory } : undefined,
    { query: { queryKey: getListProjectsQueryKey(activeCategory !== "Todos" ? { category: activeCategory } : undefined) } }
  );

  return (
    <div className="min-h-screen bg-background pt-10 pb-24">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
            <div className="w-8 h-[2px] bg-primary" />
            Portfolio
            <div className="w-8 h-[2px] bg-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
            Nuestros <span className="italic font-serif text-primary">Trabajos</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Explorá nuestra galería de proyectos realizados. Cada pieza es diseñada y construida a medida con materiales de primera calidad.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-16">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-6 py-2.5 text-sm font-semibold transition-all duration-300 rounded-none border border-transparent",
                activeCategory === cat 
                  ? "bg-primary text-primary-foreground shadow-md" 
                  : "bg-muted text-foreground hover:border-primary/30 hover:bg-muted/80"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex flex-col gap-4">
                <Skeleton className="w-full aspect-[4/3] rounded-none" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects?.length ? (
              projects.map((project) => (
                <div key={project.id} className="group cursor-pointer">
                  <div className="relative overflow-hidden aspect-[4/3] mb-6 bg-muted">
                    {project.imageUrl && (
                      <img 
                        src={project.imageUrl} 
                        alt={project.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
                  </div>
                  <div>
                    <p className="text-primary font-medium text-xs uppercase tracking-widest mb-2">{project.category}</p>
                    <h3 className="text-2xl font-bold text-foreground mb-3">{project.title}</h3>
                    <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-24 text-center text-muted-foreground">
                No se encontraron proyectos en esta categoría.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
