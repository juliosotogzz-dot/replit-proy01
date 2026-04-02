import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench, Clock, CheckCircle, FileText, Users, UsersRound } from "lucide-react";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading || !summary) {
    return <div className="p-8">Cargando...</div>;
  }

  const metrics = [
    {
      title: "Órdenes Abiertas",
      value: summary.openWorkOrders,
      icon: Wrench,
      color: "text-blue-500",
    },
    {
      title: "Órdenes En Proceso",
      value: summary.inProgressWorkOrders,
      icon: Clock,
      color: "text-orange-500",
    },
    {
      title: "Órdenes Cerradas Hoy",
      value: summary.closedWorkOrdersToday,
      icon: CheckCircle,
      color: "text-green-500",
    },
    {
      title: "Cotizaciones Pendientes",
      value: summary.pendingQuotes,
      icon: FileText,
      color: "text-yellow-500",
    },
    {
      title: "Total Clientes",
      value: summary.totalCustomers,
      icon: Users,
      color: "text-purple-500",
    },
    {
      title: "Total Empleados",
      value: summary.totalEmployees,
      icon: UsersRound,
      color: "text-pink-500",
    }
  ];

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Panel de Actividad</h2>
        <p className="text-muted-foreground mt-2">
          Resumen general de la actividad del taller
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {metric.title}
              </CardTitle>
              <metric.icon className={`h-4 w-4 ${metric.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
