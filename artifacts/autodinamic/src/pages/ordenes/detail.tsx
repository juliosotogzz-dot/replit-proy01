import { useParams } from "wouter";
import { useGetWorkOrder, getGetWorkOrderQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle2, Circle } from "lucide-react";

export default function OrdenDetail() {
  const { id } = useParams();
  const orderId = Number(id);

  const { data: order, isLoading } = useGetWorkOrder(orderId, {
    query: {
      enabled: !!orderId,
      queryKey: getGetWorkOrderQueryKey(orderId)
    }
  });

  if (isLoading || !order) {
    return <div className="p-8">Cargando orden de trabajo...</div>;
  }

  return (
    <div className="space-y-6 p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Orden {order.orderNumber}</h2>
          <p className="text-muted-foreground mt-2">
            Cotización origen: {order.quoteNumber}
          </p>
        </div>
        <Badge variant="outline" className="text-lg py-1 px-4">{order.status}</Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Datos del Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-semibold">Nombre:</span> {order.customerName}
            </div>
            {order.notes && (
              <div>
                <span className="font-semibold">Notas:</span> {order.notes}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Datos del Vehículo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-semibold">Modelo:</span> {order.vehicleModelName}
            </div>
            <div>
              <span className="font-semibold">Placas:</span> {order.vehiclePlate || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Año:</span> {order.vehicleYear || "N/A"}
            </div>
            <div>
              <span className="font-semibold">VIN:</span> {order.vehicleVin || "N/A"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Trabajos a Realizar</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Mecánicos Asignados</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id} className={item.isCompleted ? "opacity-75 bg-muted/50" : ""}>
                  <TableCell>
                    {item.isCompleted ? (
                      <CheckCircle2 className="text-green-500 h-5 w-5" />
                    ) : (
                      <Circle className="text-muted-foreground h-5 w-5" />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{item.description}</TableCell>
                  <TableCell>
                    {item.mechanics?.map(m => m.mechanicName).join(", ") || "Sin asignar"}
                  </TableCell>
                  <TableCell className="text-right">${item.subtotal}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} className="text-right font-bold text-lg">Total</TableCell>
                <TableCell className="text-right font-bold text-lg text-primary">${order.totalAmount}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
