import { useListWorkOrders } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

export default function Ordenes() {
  const { data: orders, isLoading } = useListWorkOrders();

  if (isLoading) {
    return <div className="p-8">Cargando órdenes de trabajo...</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Abierta": return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20";
      case "En Proceso": return "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20";
      case "Cerrada": return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
      default: return "bg-gray-500/10 text-gray-500 hover:bg-gray-500/20";
    }
  };

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Órdenes de Trabajo</h2>
          <p className="text-muted-foreground mt-2">
            Lista de órdenes activas e históricas
          </p>
        </div>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Cotización</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Vehículo</TableHead>
              <TableHead>Progreso</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders?.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No hay órdenes registradas.
                </TableCell>
              </TableRow>
            )}
            {orders?.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.orderNumber}</TableCell>
                <TableCell>{order.quoteNumber}</TableCell>
                <TableCell>{order.customerName}</TableCell>
                <TableCell>{order.vehicleModelName} {order.vehiclePlate ? `(${order.vehiclePlate})` : ''}</TableCell>
                <TableCell>{order.completedCount} / {order.totalCount}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(order.status)} variant="outline">
                    {order.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/ordenes/${order.id}`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
