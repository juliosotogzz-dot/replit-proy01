import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useLogout, AuthEmployee } from "@workspace/api-client-react";
import { 
  LayoutDashboard, 
  FileText, 
  Wrench, 
  Users, 
  Car, 
  LogOut,
  Settings,
  Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Panel", href: "/dashboard", icon: LayoutDashboard },
  { title: "Cotizaciones", href: "/cotizaciones", icon: FileText },
  { title: "Órdenes de Trabajo", href: "/ordenes", icon: Wrench },
  { title: "Clientes", href: "/catalogo/clientes", icon: Users },
  { title: "Vehículos", href: "/catalogo/vehiculos", icon: Car },
  { title: "Empleados", href: "/catalogo/empleados", icon: Settings },
  { title: "Clasificaciones", href: "/catalogo/clasificaciones-empleados", icon: Settings },
  { title: "Servicios", href: "/catalogo/servicios", icon: Settings },
];

export function AppLayout({ children, user }: { children: ReactNode; user: AuthEmployee }) {
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => setLocation("/login"),
    }
  });

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <Sidebar className="border-r border-border">
          <SidebarHeader className="border-b border-border py-4 px-4">
            <div className="flex items-center gap-2 font-bold text-lg text-primary">
              <Wrench className="h-5 w-5" />
              <span>AutoDinamic</span>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu className="px-2 py-4 space-y-1">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.href || location.startsWith(`${item.href}/`)}
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="border-t border-border p-4 space-y-4">
            <div className="flex flex-col">
              <span className="text-sm font-medium">{user.firstName} {user.lastName}</span>
              <span className="text-xs text-muted-foreground">{user.classification}</span>
            </div>
            <Button 
              variant="outline" 
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar Sesión
            </Button>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <header className="h-14 border-b border-border flex items-center px-4 md:hidden">
            <SidebarTrigger />
          </header>
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
