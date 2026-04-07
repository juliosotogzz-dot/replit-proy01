import { useParams } from "wouter";
import {
  useGetWorkOrder, getGetWorkOrderQueryKey,
  useListEmployees,
  useAssignMechanic,
  useRemoveMechanic,
  useCompleteWorkOrderItem,
  useCloseWorkOrder,
  useCreateWorkOrder,
  useListQuotes,
  ApiError,
} from "@workspace/api-client-react";
import type { WorkOrderItem } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, UserPlus, Lock, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const statusColors: Record<string, string> = {
  Abierta: "bg-blue-500/10 text-blue-500",
  "En Proceso": "bg-orange-500/10 text-orange-500",
  Cerrada: "bg-green-500/10 text-green-500",
};

export default function OrdenDetail() {
  const { id } = useParams();
  const orderId = Number(id);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: order, isLoading } = useGetWorkOrder(orderId, {
    query: { enabled: !!orderId, queryKey: getGetWorkOrderQueryKey(orderId) }
  });
  const { data: employees } = useListEmployees({ classification: "Mecánico" });

  const assignMechanic = useAssignMechanic();
  const removeMechanic = useRemoveMechanic();
  const completeItem = useCompleteWorkOrderItem();
  const closeOrder = useCloseWorkOrder();

  const [mechDialog, setMechDialog] = useState<{ open: boolean; itemId?: number; mechanicId: string }>({ open: false, mechanicId: "" });
  const [closeDialog, setCloseDialog] = useState(false);

  function invalidate() {
    qc.invalidateQueries({ queryKey: getGetWorkOrderQueryKey(orderId) });
    qc.invalidateQueries({ queryKey: ["listWorkOrders"] });
  }

  function handleAssignMechanic() {
    if (!mechDialog.itemId || !mechDialog.mechanicId) {
      toast({ title: "Seleccione un mecánico", variant: "destructive" }); return;
    }
    assignMechanic.mutate({
      id: orderId,
      itemId: mechDialog.itemId,
      data: { mechanicId: parseInt(mechDialog.mechanicId) }
    }, {
      onSuccess: () => { invalidate(); setMechDialog({ open: false, mechanicId: "" }); toast({ title: "Mecánico asignado exitosamente" }); },
      onError: (e: ApiError<{ error: string }>) => toast({ title: (e.data?.error) ?? "Error al asignar", variant: "destructive" }),
    });
  }

  function handleRemoveMechanic(itemId: number, mechanicId: number) {
    removeMechanic.mutate({
      id: orderId,
      itemId,
      mechanicId,
    }, {
      onSuccess: () => { invalidate(); toast({ title: "Mecánico removido exitosamente" }); },
      onError: (e: ApiError<{ error: string }>) => toast({ title: (e.data?.error) ?? "Error al remover mecánico", variant: "destructive" }),
    });
  }

  function handleCompleteItem(itemId: number) {
    completeItem.mutate({ id: orderId, itemId }, {
      onSuccess: () => { invalidate(); toast({ title: "Servicio marcado como completado" }); },
      onError: () => toast({ title: "Error al completar servicio", variant: "destructive" }),
    });
  }

  function handleCloseOrder() {
    closeOrder.mutate({ id: orderId, data: {} }, {
      onSuccess: () => { invalidate(); setCloseDialog(false); toast({ title: "Orden cerrada exitosamente" }); },
      onError: (e: ApiError<{ error: string }>) => toast({ title: (e.data?.error) ?? "Error al cerrar orden", variant: "destructive" }),
    });
  }

  if (isLoading || !order) {
    return <div className="p-8">Cargando orden de trabajo...</div>;
  }

  const allCompleted = order.items.every((i) => i.isCompleted);
  const isClosed = order.status === "Cerrada";

  return (
    <div className="space-y-6 p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Orden {order.orderNumber}</h2>
          <p className="text-muted-foreground mt-2">Cotización origen: {order.quoteNumber}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={statusColors[order.status] ?? ""} variant="outline">
            {order.status}
          </Badge>
          {!isClosed && (
            <Button
              onClick={() => setCloseDialog(true)}
              disabled={!allCompleted}
              title={!allCompleted ? "Todos los servicios deben completarse antes de cerrar" : ""}
              className="gap-2"
            >
              <Lock className="h-4 w-4" />
              Cerrar Orden
            </Button>
          )}
        </div>
      </div>

      {!isClosed && !allCompleted && (
        <div className="rounded-md border border-yellow-500/30 bg-yellow-500/5 px-4 py-3 text-sm text-yellow-700">
          Para cerrar la orden, todos los servicios deben estar completados.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Datos del Cliente</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div><span className="font-semibold">Nombre:</span> {order.customerName}</div>
            {order.notes && <div><span className="font-semibold">Notas:</span> {order.notes}</div>}
            {order.closedAt && (
              <div>
                <span className="font-semibold">Cerrada por:</span> {order.closedByName}<br/>
                <span className="font-semibold">Fecha cierre:</span> {new Date(order.closedAt).toLocaleString("es-MX")}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Datos del Vehículo</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div><span className="font-semibold">Modelo:</span> {order.vehicleModelName}</div>
            <div><span className="font-semibold">Placas:</span> {order.vehiclePlate || "N/A"}</div>
            <div><span className="font-semibold">Año:</span> {order.vehicleYear || "N/A"}</div>
            <div><span className="font-semibold">VIN:</span> {order.vehicleVin || "N/A"}</div>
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
                <TableHead className="w-10"></TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Mecánicos</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                {!isClosed && <TableHead className="text-right">Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item: WorkOrderItem) => (
                <TableRow key={item.id} className={item.isCompleted ? "opacity-70 bg-muted/30" : ""}>
                  <TableCell>
                    {item.isCompleted ? (
                      <CheckCircle2 className="text-green-500 h-5 w-5" />
                    ) : (
                      <Circle className="text-muted-foreground h-5 w-5" />
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{item.description}</p>
                    <p className="text-xs text-muted-foreground">{item.serviceName}</p>
                    {item.isCompleted && item.completedAt && (
                      <p className="text-xs text-green-600 mt-1">Completado: {new Date(item.completedAt).toLocaleString("es-MX")}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {item.mechanics?.length > 0
                        ? item.mechanics.map((m) => (
                            <div key={m.mechanicId} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1">
                              <Badge variant="secondary" className="text-xs">{m.mechanicName}</Badge>
                              {!isClosed && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-5 w-5 text-muted-foreground hover:text-destructive"
                                  onClick={() => handleRemoveMechanic(item.id, m.mechanicId)}
                                  >
                                  <X className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          ))
                        : <span className="text-muted-foreground text-sm">Sin asignar</span>
                      }
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">${item.subtotal}</TableCell>
                  {!isClosed && (
                    <TableCell className="text-right space-x-1">
                      <Button variant="outline" size="sm" className="gap-1 h-8"
                        onClick={() => setMechDialog({ open: true, itemId: item.id, mechanicId: "" })}>
                        <UserPlus className="h-3 w-3" /> Asignar
                      </Button>
                      {!item.isCompleted && (
                        <Button variant="default" size="sm" className="h-8"
                          onClick={() => handleCompleteItem(item.id)}
                          disabled={completeItem.isPending}>
                          Completar
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={isClosed ? 3 : 4} className="text-right font-bold text-lg">Total</TableCell>
                <TableCell className="text-right font-bold text-lg text-primary">${order.totalAmount}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={mechDialog.open} onOpenChange={(open) => !open && setMechDialog({ open: false, mechanicId: "" })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Asignar Mecánico</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Mecánico</Label>
              <Select value={mechDialog.mechanicId} onValueChange={(v) => setMechDialog((d) => ({ ...d, mechanicId: v }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar mecánico" /></SelectTrigger>
                <SelectContent>
                  {employees?.filter((e) => e.isActive).map((e) => (
                    <SelectItem key={e.id} value={String(e.id)}>{e.firstName} {e.lastName} ({e.employeeNumber})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMechDialog({ open: false, mechanicId: "" })}>Cancelar</Button>
            <Button onClick={handleAssignMechanic} disabled={assignMechanic.isPending}>Asignar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={closeDialog} onOpenChange={setCloseDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Cerrar Orden de Trabajo</DialogTitle></DialogHeader>
          <p>¿Está seguro que desea cerrar la orden <strong>{order.orderNumber}</strong>? Esta acción no se puede deshacer. Todos los servicios serán marcados como finalizados.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCloseDialog(false)}>Cancelar</Button>
            <Button onClick={handleCloseOrder} disabled={closeOrder.isPending}>Cerrar Orden</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
