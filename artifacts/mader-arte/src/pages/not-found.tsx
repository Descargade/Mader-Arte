import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center px-4">
        <div className="inline-flex items-center justify-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
          <div className="w-8 h-[2px] bg-primary" />
          Error
          <div className="w-8 h-[2px] bg-primary" />
        </div>
        <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-foreground mb-4">404</h1>
        <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-4">Página no encontrada</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          La página que buscás no existe o fue movida. Volvé al inicio o explorá nuestros servicios.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-none px-8 h-12 font-semibold gap-2">
              <Home className="w-4 h-4" /> Ir al Inicio
            </Button>
          </Link>
          <Button variant="outline" onClick={() => window.history.back()} className="rounded-none px-8 h-12 font-semibold gap-2">
            <ArrowLeft className="w-4 h-4" /> Volver
          </Button>
        </div>
      </div>
    </div>
  );
}
