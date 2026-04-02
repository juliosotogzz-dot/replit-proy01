import { useState } from "react";
import { useListWorkOrders, useCreateWorkOrder, useListQuotes, getListWorkOrdersQueryKey, getListQuotesQueryKey, ApiError } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Eye, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const getStatusColor = (status: string) => {
  switch (status) {
    case "Abierta": return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20";
    case "En Proceso": return "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20";
    case "Cerrada": return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
    default: return "bg-gray-500/10 text-gray-500 hover:bg-gray-500/20";
  }
};

export default function Ordenes() {
  const { data: orders, isLoading } = useListWorkOrders({});
  const { data: quotes } = useListQuotes({ status: "Borrador" });
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const createOrder = useCreateWorkOrder();
  const [open, setOpen] = useState(false);
  const [quoteId, setQuoteId] = useState("");

  function handleCreate() {
    if (!quoteId) { toast({ title: "Seleccione una cotización", variant: "destructive" }); return; }
    createOrder.mutate({ data: { quoteId: parseInt(quoteId), createdById: 0 } }, {
      onSuccess: (order) => {
        qc.invalidateQueries({ queryKey: getListWorkOrdersQueryKey() });
        qc.invalidateQueries({ queryKey: getListQuotesQueryKey({ status: "Borrador" }) });
        setOpen(false);
        setQuoteId("");
        toast({ title: "Orden creada", description: `Se creó ${order.orderNumber}` });
        navigate(`/ordenes/${order.id}`);
      },
      onError: (e: ApiError<{ error: string }>) => toast({ title: (e.data?.error) ?? "Error al crear orden", variant: "destructive" }),
    });
  }

  if (isLoading) {
    return <div className="p-8">Cargando órdenes de trabajo...</div>;
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Órdenes de Trabajo</h2>
          <p className="text-muted-foreground mt-2">Lista de órdenes activas e históricas</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Nueva Orden
        </Button>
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
                <TableCell>
                  <span className={order.completedCount === order.totalCount && order.totalCount > 0 ? "text-green-600 font-medium" : ""}>
                    {order.completedCount} / {order.totalCount}
                  </span>
                </TableCell>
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva Orden de Trabajo</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <p className="text-sm text-muted-foreground">
              Se creará la orden a partir de una cotización en estado <strong>Borrador</strong>. La cotización pasará automáticamente al estado <strong>Aprobada</strong>.
            </p>
            <div className="grid gap-2">
              <Label>Cotización *</Label>
              <Select value={quoteId} onValueChange={setQuoteId}>
                <SelectTrigger><SelectValue placeholder="Seleccionar cotización" /></SelectTrigger>
                <SelectContent>
                  {quotes?.length === 0 && (
                    <SelectItem value="_none" disabled>No hay cotizaciones disponibles</SelectItem>
                  )}
                  {quotes?.map((q) => (
                    <SelectItem key={q.id} value={String(q.id)}>
                      {q.quoteNumber} — {q.customerName} ({q.vehicleModelName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={createOrder.isPending}>Crear Orden</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
