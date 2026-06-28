import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, FolderKanban, MessageSquareQuote, Package, ShoppingCart, Settings, LogOut, Tags, Layers, Wrench } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useGetStats, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

export function AdminLayout({ children, title }: { children: React.ReactNode; title: string }) {
  const [location] = useLocation();
  const { logout, admin } = useAuth();
  const { data: stats } = useGetStats({ query: { queryKey: getGetStatsQueryKey() } });

  const nav = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/proyectos", label: "Proyectos", icon: FolderKanban },
    { href: "/admin/productos", label: "Productos", icon: Package },
    { href: "/admin/categorias", label: "Categorías", icon: Tags },
    { href: "/admin/materiales", label: "Materiales", icon: Layers },
    { href: "/admin/servicios", label: "Servicios", icon: Wrench },
    { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingCart, badge: stats?.pendingOrders },
    { href: "/admin/presupuestos", label: "Presupuestos", icon: MessageSquareQuote, badge: stats?.pendingQuotes },
    { href: "/admin/configuracion", label: "Configuración", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-3 sm:py-4 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2 sm:gap-3 group">
            <div className="w-6 h-6 sm:w-7 sm:h-7 bg-primary rotate-45" />
            <div>
              <span className="font-bold text-xs sm:text-sm">Mader_Arte.dc</span>
              <span className="text-[0.6rem] sm:text-xs text-muted-foreground block -mt-0.5">Panel de Administración</span>
            </div>
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            {stats?.unreadNotifications ? (
              <span className="text-[10px] sm:text-xs bg-primary text-white rounded-full px-1.5 sm:px-2 py-0.5 font-semibold">
                {stats.unreadNotifications}
              </span>
            ) : null}
            <span className="text-xs sm:text-sm text-muted-foreground hidden lg:block">{admin?.name}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => logout()}
              className="rounded-none h-8 gap-1.5 text-xs sm:text-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 sm:py-8">
        <div className="flex flex-col md:flex-row gap-6 sm:gap-8">
          <aside className="w-full md:w-52 lg:w-56 shrink-0">
            <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto pb-4 md:pb-0">
              {nav.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5 transition-colors shrink-0 border-l-2 text-xs sm:text-sm",
                      isActive
                        ? "bg-primary/10 text-primary border-primary font-semibold"
                        : "text-muted-foreground border-transparent hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span className="ml-auto bg-primary text-white text-[10px] rounded-full min-w-[16px] h-4 flex items-center justify-center font-bold">
                        {item.badge > 9 ? "9+" : item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="mb-4 sm:mb-6">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h1>
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
