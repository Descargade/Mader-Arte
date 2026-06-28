import { Link } from "wouter";
import { useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { Instagram, Phone, MapPin, Mail } from "lucide-react";

export default function Footer() {
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-6 group inline-flex">
              <div className="w-8 h-8 bg-primary rounded-sm rotate-45 flex items-center justify-center transition-transform group-hover:rotate-90 duration-500">
                <div className="w-4 h-4 bg-secondary rounded-sm -rotate-45" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-xl leading-none tracking-tight text-white">Mader_Arte.dc</span>
                <span className="text-[0.6rem] font-medium text-white/60 tracking-widest uppercase">Carpintería a Medida</span>
              </div>
            </Link>
            <p className="text-sm text-white/70 max-w-xs">
              {settings?.footerText || "Diseñamos y creamos espacios que te representan. Calidad premium y atención personalizada en Valle de Uco, Mendoza."}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-6 text-white">Enlaces</h4>
            <ul className="space-y-4 text-sm text-white/70">
              <li><Link href="/" className="hover:text-primary transition-colors">Inicio</Link></li>
              <li><Link href="/servicios" className="hover:text-primary transition-colors">Servicios</Link></li>
              <li><Link href="/proyectos" className="hover:text-primary transition-colors">Proyectos</Link></li>
              <li><Link href="/productos" className="hover:text-primary transition-colors">Catálogo</Link></li>
              <li><Link href="/presupuesto" className="hover:text-primary transition-colors">Presupuesto</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-6 text-white">Contacto</h4>
            <ul className="space-y-4 text-sm text-white/70">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>{settings?.address || "Valle de Uco, Mendoza, Argentina"}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <a href={`tel:${settings?.phone || "+5492622123456"}`} className="hover:text-primary transition-colors">
                  {settings?.phone || "+54 9 2622 12-3456"}
                </a>
              </li>
              {settings?.email && (
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary shrink-0" />
                  <a href={`mailto:${settings.email}`} className="hover:text-primary transition-colors">
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-6 text-white">Redes Sociales</h4>
            <div className="flex gap-4">
              <a 
                href={settings?.instagram?.startsWith("http") ? settings.instagram : `https://instagram.com/${settings?.instagram?.replace("@", "") || "mader_arte.dc"}`}
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary text-white transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>&copy; {new Date().getFullYear()} Mader_Arte.dc. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <Link href="/admin" className="hover:text-white transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
