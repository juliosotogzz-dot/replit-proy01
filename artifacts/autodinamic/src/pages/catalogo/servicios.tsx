import { useListServices, useListServiceDetails } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Servicios() {
  const { data: services } = useListServices();
  const { data: serviceDetails } = useListServiceDetails();

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Catálogo de Servicios</h2>
        <p className="text-muted-foreground mt-2">
          Servicios maestros y detalles por modelo
        </p>
      </div>

      <Tabs defaultValue="maestros" className="w-full">
        <TabsList>
          <TabsTrigger value="maestros">Servicios Maestros</TabsTrigger>
          <TabsTrigger value="detalles">Precios y Tiempos</TabsTrigger>
        </TabsList>
        
        <TabsContent value="maestros" className="mt-6 border rounded-md bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Descripción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services?.map(service => (
                <TableRow key={service.id}>
                  <TableCell className="font-medium">{service.code}</TableCell>
                  <TableCell>{service.name}</TableCell>
                  <TableCell>{service.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>

        <TabsContent value="detalles" className="mt-6 border rounded-md bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Servicio</TableHead>
                <TableHead>Modelo</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Precio Base</TableHead>
                <TableHead>Horas Est.</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {serviceDetails?.map(detail => (
                <TableRow key={detail.id}>
                  <TableCell className="font-medium">{detail.serviceName}</TableCell>
                  <TableCell>{detail.modelName} ({detail.brandName})</TableCell>
                  <TableCell>{detail.categoryName}</TableCell>
                  <TableCell>${detail.basePrice}</TableCell>
                  <TableCell>{detail.estimatedHours || "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </div>
  );
}
