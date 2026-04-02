import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import { ProtectedRoute } from "@/components/layout/protected-route";

// Pages
import Empleados from "@/pages/catalogo/empleados";
import Clientes from "@/pages/catalogo/clientes";
import Vehiculos from "@/pages/catalogo/vehiculos";
import Servicios from "@/pages/catalogo/servicios";
import ClasificacionesEmpleados from "@/pages/catalogo/clasificaciones-empleados";
import Cotizaciones from "@/pages/cotizaciones/index";
import CotizacionDetail from "@/pages/cotizaciones/detail";
import Ordenes from "@/pages/ordenes/index";
import OrdenDetail from "@/pages/ordenes/detail";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      <Route path="/">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/catalogo/empleados">
        <ProtectedRoute>
          <Empleados />
        </ProtectedRoute>
      </Route>

      <Route path="/catalogo/clientes">
        <ProtectedRoute>
          <Clientes />
        </ProtectedRoute>
      </Route>

      <Route path="/catalogo/vehiculos">
        <ProtectedRoute>
          <Vehiculos />
        </ProtectedRoute>
      </Route>

      <Route path="/catalogo/servicios">
        <ProtectedRoute>
          <Servicios />
        </ProtectedRoute>
      </Route>

      <Route path="/catalogo/clasificaciones-empleados">
        <ProtectedRoute>
          <ClasificacionesEmpleados />
        </ProtectedRoute>
      </Route>

      <Route path="/cotizaciones">
        <ProtectedRoute>
          <Cotizaciones />
        </ProtectedRoute>
      </Route>

      <Route path="/cotizaciones/:id">
        <ProtectedRoute>
          <CotizacionDetail />
        </ProtectedRoute>
      </Route>

      <Route path="/ordenes">
        <ProtectedRoute>
          <Ordenes />
        </ProtectedRoute>
      </Route>

      <Route path="/ordenes/:id">
        <ProtectedRoute>
          <OrdenDetail />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
