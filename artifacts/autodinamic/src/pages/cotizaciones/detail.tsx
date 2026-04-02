import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetQuote, getGetQuoteQueryKey,
  useAddQuoteItem, useDeleteQuoteItem,
  useListServices, useListServiceDetails,
  useCreateWorkOrder,
  useUpdateQuote,
  ApiError,
} from "@workspace/api-client-react";
import type { QuoteItem } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, ClipboardList, CheckCircle } from "lucide-react";

const getStatusColor = (status: string) => {
  switch (status) {
    case "Aprobada": return "bg-green-500/10 text-green-500";
    case "Cancelada": return "bg-red-500/10 text-red-500";
    default: return "bg-yellow-500/10 text-yellow-700";
  }
};

export default function CotizacionDetail() {
  const { id } = useParams();
  const quoteId = Number(id);
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: quote, isLoading } = useGetQuote(quoteId, {
    query: { enabled: !!quoteId, queryKey: getGetQuoteQueryKey(quoteId) }
  });
  const { data: services } = useListServices();
  const { data: allDetails } = useListServiceDetails({});

  const addItem = useAddQuoteItem();
  const removeItem = useDeleteQuoteItem();
  const createOrder = useCreateWorkOrder();
  const updateQuote = useUpdateQuote();

  const [addOpen, setAddOpen] = useState(false);
  const [itemForm, setItemForm] = useState({ serviceId: "", serviceDetailId: "", description: "", unitPrice: "", quantity: "1" });
  const [orderDialog, setOrderDialog] = useState(false);
  const [approveDialog, setApproveDialog] = useState(false);

  function invalidate() {
    qc.invalidateQueries({ queryKey: getGetQuoteQueryKey(quoteId) });
    qc.invalidateQueries({ queryKey: ["listQuotes"] });
  }

  const filteredDetails = itemForm.serviceId
    ? allDetails?.filter((d) => d.serviceId === parseInt(itemForm.serviceId))
    : [];

  function onServiceChange(svcId: string) {
    setItemForm((f) => ({ ...f, serviceId: svcId, serviceDetailId: "", description: "", unitPrice: "" }));
  }

  function onDetailChange(detailId: string) {
    const detail = allDetails?.find((d) => d.id === parseInt(detailId));
    setItemForm((f) => ({
      ...f,
      serviceDetailId: detailId,
      unitPrice: detail ? detail.basePrice : f.unitPrice,
      description: detail ? `${detail.serviceName} - ${detail.modelName}` : f.description,
    }));
  }

  function handleAddItem() {
    if (!itemForm.serviceId || !itemForm.description || !itemForm.unitPrice) {
      toast({ title: "Servicio, descripción y precio son requeridos", variant: "destructive" }); return;
    }
    addItem.mutate({
      id: quoteId,
      data: {
        serviceId: parseInt(itemForm.serviceId),
        serviceDetailId: itemForm.serviceDetailId ? parseInt(itemForm.serviceDetailId) : null,
        description: itemForm.description,
        unitPrice: itemForm.unitPrice,
        quantity: parseInt(itemForm.quantity) || 1,
      }
    }, {
      onSuccess: () => {
        invalidate();
        setAddOpen(false);
        setItemForm({ serviceId: "", serviceDetailId: "", description: "", unitPrice: "", quantity: "1" });
        toast({ title: "Servicio agregado" });
      },
      onError: () => toast({ title: "Error al agregar servicio", variant: "destructive" }),
    });
  }

  function handleRemoveItem(itemId: number) {
    removeItem.mutate({ id: quoteId, itemId }, {
      onSuccess: () => { invalidate(); toast({ title: "Servicio eliminado" }); },
      onError: () => toast({ title: "Error al eliminar", variant: "destructive" }),
    });
  }

  function handleApproveQuote() {
    updateQuote.mutate({ id: quoteId, data: { status: "Aprobada" } }, {
      onSuccess: () => {
        invalidate();
        setApproveDialog(false);
        toast({ title: "Cotización aprobada", description: "Ahora puede crear una orden de trabajo." });
      },
      onError: (e: ApiError<{ error: string }>) => toast({ title: (e.data?.error) ?? "Error al aprobar cotización", variant: "destructive" }),
    });
  }

  function handleCreateOrder() {
    createOrder.mutate({ data: { quoteId } }, {
      onSuccess: (order) => {
        qc.invalidateQueries({ queryKey: ["listWorkOrders"] });
        invalidate();
        setOrderDialog(false);
        toast({ title: "Orden de trabajo creada", description: order.orderNumber });
        navigate(`/ordenes/${order.id}`);
      },
      onError: (e: ApiError<{ error: string }>) => toast({ title: (e.data?.error) ?? "Error al crear orden", variant: "destructive" }),
    });
  }

  if (isLoading || !quote) {
    return <div className="p-8">Cargando cotización...</div>;
  }

  const isDraft = quote.status === "Borrador";
  const isApproved = quote.status === "Aprobada";

  return (
    <div className="space-y-6 p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cotización {quote.quoteNumber}</h2>
          <p className="text-muted-foreground mt-2">
            Creada por: {quote.createdByName}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={getStatusColor(quote.status)} variant="outline">{quote.status}</Badge>
          {isDraft && quote.items.length > 0 && (
            <Button onClick={() => setApproveDialog(true)} variant="outline" className="gap-2 border-green-500 text-green-600 hover:bg-green-50">
              <CheckCircle className="h-4 w-4" /> Aprobar Cotización
            </Button>
          )}
          {isApproved && (
            <Button onClick={() => setOrderDialog(true)} className="gap-2 bg-orange-500 hover:bg-orange-600 text-white">
              <ClipboardList className="h-4 w-4" /> Crear Orden de Trabajo
            </Button>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Datos del Cliente</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div><span className="font-semibold">Nombre:</span> {quote.customerName}</div>
            {quote.notes && <div><span className="font-semibold">Notas:</span> {quote.notes}</div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Datos del Vehículo</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div><span className="font-semibold">Modelo:</span> {quote.vehicleModelName}</div>
            <div><span className="font-semibold">Placas:</span> {quote.vehiclePlate || "N/A"}</div>
            <div><span className="font-semibold">Año:</span> {quote.vehicleYear || "N/A"}</div>
            <div><span className="font-semibold">VIN:</span> {quote.vehicleVin || "N/A"}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Servicios Cotizados</CardTitle>
            {isDraft && (
              <Button variant="outline" size="sm" onClick={() => setAddOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" /> Agregar Servicio
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {quote.items.length === 0 && (
            <p className="text-center text-muted-foreground py-6">No hay servicios en esta cotización. Agregue servicios para continuar.</p>
          )}
          {quote.items.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descripción</TableHead>
                  <TableHead className="text-right">Precio Unitario</TableHead>
                  <TableHead className="text-right">Cantidad</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                  {isDraft && <TableHead className="text-right">Acciones</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {quote.items.map((item: QuoteItem) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell className="text-right">${item.unitPrice}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right font-medium">${item.subtotal}</TableCell>
                    {isDraft && (
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                          onClick={() => handleRemoveItem(item.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={isDraft ? 4 : 3} className="text-right font-bold text-lg">Total</TableCell>
                  <TableCell className="text-right font-bold text-lg text-primary">${quote.totalAmount}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Agregar Servicio</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Servicio *</Label>
              <Select value={itemForm.serviceId} onValueChange={onServiceChange}>
                <SelectTrigger><SelectValue placeholder="Seleccionar servicio" /></SelectTrigger>
                <SelectContent>
                  {services?.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {filteredDetails && filteredDetails.length > 0 && (
              <div className="grid gap-2">
                <Label>Precio por Modelo (opcional)</Label>
                <Select value={itemForm.serviceDetailId} onValueChange={onDetailChange}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar precio predefinido" /></SelectTrigger>
                  <SelectContent>
                    {filteredDetails.map((d) => (
                      <SelectItem key={d.id} value={String(d.id)}>
                        {d.modelName} ({d.brandName}) — ${d.basePrice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid gap-2">
              <Label>Descripción *</Label>
              <Input value={itemForm.description} onChange={(e) => setItemForm((f) => ({ ...f, description: e.target.value }))} placeholder="Descripción del trabajo..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Precio Unitario (MXN) *</Label>
                <Input type="number" step="0.01" value={itemForm.unitPrice} onChange={(e) => setItemForm((f) => ({ ...f, unitPrice: e.target.value }))} placeholder="500.00" />
              </div>
              <div className="grid gap-2">
                <Label>Cantidad</Label>
                <Input type="number" min="1" value={itemForm.quantity} onChange={(e) => setItemForm((f) => ({ ...f, quantity: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancelar</Button>
            <Button onClick={handleAddItem} disabled={addItem.isPending}>Agregar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={approveDialog} onOpenChange={setApproveDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Aprobar Cotización</DialogTitle></DialogHeader>
          <p>¿Desea aprobar la cotización <strong>{quote.quoteNumber}</strong>?</p>
          <p className="text-sm text-muted-foreground mt-1">Una vez aprobada, no podrá agregar ni eliminar servicios, pero podrá generar una orden de trabajo.</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>Cliente: <strong>{quote.customerName}</strong></li>
            <li>Vehículo: <strong>{quote.vehicleModelName}</strong></li>
            <li>Servicios: <strong>{quote.items.length}</strong></li>
            <li>Total: <strong>${quote.totalAmount}</strong></li>
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveDialog(false)}>Cancelar</Button>
            <Button onClick={handleApproveQuote} disabled={updateQuote.isPending} className="bg-green-600 hover:bg-green-700 text-white">
              {updateQuote.isPending ? "Aprobando..." : "Aprobar Cotización"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={orderDialog} onOpenChange={setOrderDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Crear Orden de Trabajo</DialogTitle></DialogHeader>
          <p>Se creará una orden de trabajo basada en la cotización aprobada <strong>{quote.quoteNumber}</strong>.</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>Cliente: <strong>{quote.customerName}</strong></li>
            <li>Vehículo: <strong>{quote.vehicleModelName}</strong></li>
            <li>Servicios: <strong>{quote.items.length}</strong></li>
            <li>Total: <strong>${quote.totalAmount}</strong></li>
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOrderDialog(false)}>Cancelar</Button>
            <Button onClick={handleCreateOrder} disabled={createOrder.isPending} className="bg-orange-500 hover:bg-orange-600 text-white">
              {createOrder.isPending ? "Creando..." : "Confirmar y Crear Orden"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
