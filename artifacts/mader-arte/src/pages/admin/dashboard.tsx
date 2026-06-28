import { AdminLayout } from "@/components/admin/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetStats, getGetStatsQueryKey, useListQuotes, getListQuotesQueryKey, useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { FolderKanban, MessageSquareQuote, Clock, ShoppingCart, Package, CheckCircle, XCircle, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableHeader, TableRow, TableBody, TableCell, TableHead } from "@/components/ui/table";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

import { quoteStatusMap, orderStatusMap } from "@/lib/status-maps";

function MetricCard({
  title, value, icon: Icon, loading, color, sub,
}: { title: string; value?: number; icon: React.ElementType; loading: boolean; color?: string; sub?: string }) {
  return (
    <Card className="rounded-none border-border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={cn("h-4 w-4", color ?? "text-muted-foreground")} />
      </CardHeader>
      <CardContent>
        {loading ? <Skeleton className="h-8 w-16" /> : (
          <div>
            <div className={cn("text-2xl sm:text-3xl font-bold", color)}>{value ?? 0}</div>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStats({ query: { queryKey: getGetStatsQueryKey() } });
  const { data: quotes, isLoading: quotesLoading } = useListQuotes({}, { query: { queryKey: getListQuotesQueryKey() } });
  const { data: orders, isLoading: ordersLoading } = useListOrders({}, { query: { queryKey: getListOrdersQueryKey() } });

  const recentQuotes = quotes?.slice(0, 5) ?? [];
  const recentOrders = orders?.slice(0, 5) ?? [];

  const quotesChartData = [
    { name: "Pendientes", value: stats?.pendingQuotes ?? 0, color: "#eab308" },
    { name: "Aprobados",  value: stats?.approvedQuotes ?? 0, color: "#22c55e" },
    { name: "Rechazados", value: stats?.rejectedQuotes ?? 0, color: "#ef4444" },
  ];

  const ordersChartData = [
    { name: "Pendientes",  value: stats?.pendingOrders ?? 0,   color: "#f97316" },
    { name: "Aprobados",   value: stats?.approvedOrders ?? 0,  color: "#22c55e" },
    { name: "Completados", value: stats?.completedOrders ?? 0, color: "#6b7280" },
    { name: "Rechazados",  value: stats?.rejectedOrders ?? 0,  color: "#ef4444" },
  ];

  return (
    <AdminLayout title="Dashboard">
      {/* Quotes metrics */}
      <div className="mb-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Presupuestos</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard title="Recibidos"  value={stats?.totalQuotes}   icon={MessageSquareQuote} loading={statsLoading} />
          <MetricCard title="Pendientes" value={stats?.pendingQuotes}  icon={Clock}    loading={statsLoading} color="text-yellow-600" />
          <MetricCard title="Aprobados"  value={stats?.approvedQuotes} icon={CheckCircle} loading={statsLoading} color="text-green-600" />
          <MetricCard title="Rechazados" value={stats?.rejectedQuotes} icon={XCircle}  loading={statsLoading} color="text-red-500" />
        </div>
      </div>

      {/* Orders metrics */}
      <div className="mb-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Pedidos</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard title="Recibidos"   value={stats?.totalOrders}     icon={ShoppingCart}  loading={statsLoading} />
          <MetricCard title="Pendientes"  value={stats?.pendingOrders}   icon={Clock}         loading={statsLoading} color="text-orange-500" />
          <MetricCard title="Aprobados"   value={stats?.approvedOrders}  icon={CheckCircle}   loading={statsLoading} color="text-green-600" />
          <MetricCard title="Completados" value={stats?.completedOrders} icon={RotateCcw}     loading={statsLoading} color="text-gray-500" />
        </div>
      </div>

      {/* Products metrics */}
      <div className="mb-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Productos</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Catálogo total" value={stats?.totalProducts}   icon={Package}     loading={statsLoading} />
          <MetricCard title="Vendidos"        value={stats?.soldProducts}    icon={CheckCircle} loading={statsLoading} color="text-primary" />
          <MetricCard title="Proyectos"       value={stats?.totalProjects}   icon={FolderKanban} loading={statsLoading} />
          <MetricCard title="Destacados"      value={stats?.featuredProjects} icon={FolderKanban} loading={statsLoading} color="text-primary" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="rounded-none border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Estado de Presupuestos</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={quotesChartData} barSize={36}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip formatter={(v) => [v, "Cantidad"]} contentStyle={{ borderRadius: 0, fontSize: 12 }} />
                <Bar dataKey="value" radius={0}>
                  {quotesChartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-none border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Estado de Pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={ordersChartData} barSize={32}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip formatter={(v) => [v, "Cantidad"]} contentStyle={{ borderRadius: 0, fontSize: 12 }} />
                <Bar dataKey="value" radius={0}>
                  {ordersChartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent quotes */}
        <Card className="rounded-none border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Últimos Presupuestos</CardTitle>
            <Link href="/admin/presupuestos" className="text-xs text-primary hover:underline">Ver todos</Link>
          </CardHeader>
          <CardContent className="p-0">
            {quotesLoading ? (
              <div className="p-6 space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : recentQuotes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Sin solicitudes recientes.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Fecha</TableHead>
                      <TableHead className="text-xs">Cliente</TableHead>
                      <TableHead className="text-xs">Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentQuotes.map((q) => (
                      <TableRow key={q.id}>
                        <TableCell className="text-xs whitespace-nowrap">{format(new Date(q.createdAt), "dd/MM/yy")}</TableCell>
                        <TableCell className="text-xs font-medium">{q.clientName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("rounded-none text-[10px] px-1.5", quoteStatusMap[q.status]?.className)}>
                            {quoteStatusMap[q.status]?.label ?? q.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent orders */}
        <Card className="rounded-none border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Últimos Pedidos</CardTitle>
            <Link href="/admin/pedidos" className="text-xs text-primary hover:underline">Ver todos</Link>
          </CardHeader>
          <CardContent className="p-0">
            {ordersLoading ? (
              <div className="p-6 space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Sin pedidos recientes.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">N°</TableHead>
                      <TableHead className="text-xs">Cliente</TableHead>
                      <TableHead className="text-xs">Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentOrders.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell className="text-xs font-mono text-muted-foreground">{o.orderNumber ?? `#${o.id}`}</TableCell>
                        <TableCell className="text-xs font-medium">{o.clientName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("rounded-none text-[10px] px-1.5", orderStatusMap[o.status]?.className)}>
                            {orderStatusMap[o.status]?.label ?? o.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
