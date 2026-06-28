import { Suspense, lazy } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { ProtectedRoute } from "@/components/admin/protected-route";
import { ErrorBoundary } from "@/components/error-boundary";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { FloatingButtons } from "@/components/layout/floating-buttons";

const NotFound = lazy(() => import("@/pages/not-found"));
const Home = lazy(() => import("@/pages/home"));
const Projects = lazy(() => import("@/pages/projects"));
const Quote = lazy(() => import("@/pages/quote"));
const Products = lazy(() => import("@/pages/products"));
const ProductDetail = lazy(() => import("@/pages/product-detail"));
const Services = lazy(() => import("@/pages/services"));
const AdminLogin = lazy(() => import("@/pages/admin/login"));
const AdminDashboard = lazy(() => import("@/pages/admin/dashboard"));
const AdminProjects = lazy(() => import("@/pages/admin/projects"));
const AdminQuotes = lazy(() => import("@/pages/admin/quotes"));
const AdminProducts = lazy(() => import("@/pages/admin/products"));
const AdminOrders = lazy(() => import("@/pages/admin/orders"));
const AdminSettings = lazy(() => import("@/pages/admin/settings"));
const AdminCategories = lazy(() => import("@/pages/admin/categories"));
const AdminMaterials = lazy(() => import("@/pages/admin/materials"));
const AdminServices = lazy(() => import("@/pages/admin/services"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function PageSpinner() {
  return (
    <div className="flex h-[60vh] w-full items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Switch>
        <Route path="/">
          <PublicLayout><Home /></PublicLayout>
        </Route>
        <Route path="/proyectos">
          <PublicLayout><Projects /></PublicLayout>
        </Route>
        <Route path="/servicios">
          <PublicLayout><Services /></PublicLayout>
        </Route>
        <Route path="/presupuesto">
          <PublicLayout><Quote /></PublicLayout>
        </Route>
        <Route path="/productos">
          <PublicLayout><Products /></PublicLayout>
        </Route>
        <Route path="/productos/:id">
          {(params) => <PublicLayout><ProductDetail id={Number(params.id)} /></PublicLayout>}
        </Route>

        <Route path="/admin/login" component={AdminLogin} />

        <Route path="/admin">
          <ProtectedRoute><AdminDashboard /></ProtectedRoute>
        </Route>
        <Route path="/admin/proyectos">
          <ProtectedRoute><AdminProjects /></ProtectedRoute>
        </Route>
        <Route path="/admin/presupuestos">
          <ProtectedRoute><AdminQuotes /></ProtectedRoute>
        </Route>
        <Route path="/admin/productos">
          <ProtectedRoute><AdminProducts /></ProtectedRoute>
        </Route>
        <Route path="/admin/pedidos">
          <ProtectedRoute><AdminOrders /></ProtectedRoute>
        </Route>
        <Route path="/admin/configuracion">
          <ProtectedRoute><AdminSettings /></ProtectedRoute>
        </Route>
        <Route path="/admin/categorias">
          <ProtectedRoute><AdminCategories /></ProtectedRoute>
        </Route>
        <Route path="/admin/materiales">
          <ProtectedRoute><AdminMaterials /></ProtectedRoute>
        </Route>
        <Route path="/admin/servicios">
          <ProtectedRoute><AdminServices /></ProtectedRoute>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "")}>
            <ErrorBoundary>
              <Router />
            </ErrorBoundary>
          </WouterRouter>
          <Toaster />
          <FloatingButtons />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
