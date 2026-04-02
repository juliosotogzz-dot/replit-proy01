import { useParams } from "wouter";
import { useGetQuote, getGetQuoteQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function CotizacionDetail() {
  const { id } = useParams();
  const quoteId = Number(id);

  const { data: quote, isLoading } = useGetQuote(quoteId, {
    query: {
      enabled: !!quoteId,
      queryKey: getGetQuoteQueryKey(quoteId)
    }
  });

  if (isLoading || !quote) {
    return <div className="p-8">Cargando cotización...</div>;
  }

  return (
    <div className="space-y-6 p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cotización {quote.quoteNumber}</h2>
          <p className="text-muted-foreground mt-2">
            Detalles de la cotización
          </p>
        </div>
        <Badge variant="outline" className="text-lg py-1 px-4">{quote.status}</Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Datos del Cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-semibold">Nombre:</span> {quote.customerName}
            </div>
            {quote.notes && (
              <div>
                <span className="font-semibold">Notas:</span> {quote.notes}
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
              <span className="font-semibold">Modelo:</span> {quote.vehicleModelName}
            </div>
            <div>
              <span className="font-semibold">Placas:</span> {quote.vehiclePlate || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Año:</span> {quote.vehicleYear || "N/A"}
            </div>
            <div>
              <span className="font-semibold">VIN:</span> {quote.vehicleVin || "N/A"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Servicios Cotizados</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descripción</TableHead>
                <TableHead className="text-right">Precio Unitario</TableHead>
                <TableHead className="text-right">Cantidad</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quote.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell className="text-right">${item.unitPrice}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right font-medium">${item.subtotal}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} className="text-right font-bold text-lg">Total</TableCell>
                <TableCell className="text-right font-bold text-lg text-primary">${quote.totalAmount}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
