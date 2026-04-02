import { useListQuotes } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

export default function Cotizaciones() {
  const { data: quotes, isLoading } = useListQuotes();

  if (isLoading) {
    return <div className="p-8">Cargando cotizaciones...</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Aprobada": return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
      case "Cancelada": return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
      default: return "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20";
    }
  };

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cotizaciones</h2>
          <p className="text-muted-foreground mt-2">
            Lista de cotizaciones generadas
          </p>
        </div>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Vehículo</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotes?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No hay cotizaciones registradas.
                </TableCell>
              </TableRow>
            )}
            {quotes?.map((quote) => (
              <TableRow key={quote.id}>
                <TableCell className="font-medium">{quote.quoteNumber}</TableCell>
                <TableCell>{quote.customerName}</TableCell>
                <TableCell>{quote.vehicleModelName} {quote.vehiclePlate ? `(${quote.vehiclePlate})` : ''}</TableCell>
                <TableCell>${quote.totalAmount}</TableCell>
                <TableCell>
                  <Badge className={getStatusColor(quote.status)} variant="outline">
                    {quote.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/cotizaciones/${quote.id}`}>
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
