import { useState } from "react";
import { useListQuotes, useCreateQuote, useListCustomers, useListVehicleModels, getListQuotesQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Eye, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

const getStatusColor = (status: string) => {
  switch (status) {
    case "Aprobada": return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
    case "Cancelada": return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
    default: return "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20";
  }
};

type QuoteForm = {
  customerId: string;
  vehicleModelId: string;
  vehiclePlate: string;
  vehicleYear: string;
  vehicleVin: string;
  notes: string;
};

export default function Cotizaciones() {
  const { data: quotes, isLoading } = useListQuotes({});
  const { data: customers } = useListCustomers({});
  const { data: models } = useListVehicleModels({});
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const createQuote = useCreateQuote();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<QuoteForm>({ customerId: "", vehicleModelId: "", vehiclePlate: "", vehicleYear: "", vehicleVin: "", notes: "" });

  function handleCreate() {
    if (!form.customerId || !form.vehicleModelId) {
      toast({ title: "Cliente y modelo son requeridos", variant: "destructive" });
      return;
    }
    createQuote.mutate({
      data: {
        customerId: parseInt(form.customerId),
        vehicleModelId: parseInt(form.vehicleModelId),
        vehiclePlate: form.vehiclePlate || null,
        vehicleYear: form.vehicleYear ? parseInt(form.vehicleYear) : null,
        vehicleVin: form.vehicleVin || null,
        notes: form.notes || null,
        createdById: 0,
      }
    }, {
      onSuccess: (quote) => {
        qc.invalidateQueries({ queryKey: getListQuotesQueryKey() });
        setOpen(false);
        setForm({ customerId: "", vehicleModelId: "", vehiclePlate: "", vehicleYear: "", vehicleVin: "", notes: "" });
        toast({ title: "Cotización creada", description: `Se creó ${quote.quoteNumber}. Ahora puede agregar servicios.` });
        navigate(`/cotizaciones/${quote.id}`);
      },
      onError: () => toast({ title: "Error al crear cotización", variant: "destructive" }),
    });
  }

  if (isLoading) {
    return <div className="p-8">Cargando cotizaciones...</div>;
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cotizaciones</h2>
          <p className="text-muted-foreground mt-2">Lista de cotizaciones generadas</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Nueva Cotización
        </Button>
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nueva Cotización</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Cliente *</Label>
              <Select value={form.customerId} onValueChange={(v) => setForm((f) => ({ ...f, customerId: v }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar cliente" /></SelectTrigger>
                <SelectContent>
                  {customers?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.firstName} {c.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Modelo de Vehículo *</Label>
              <Select value={form.vehicleModelId} onValueChange={(v) => setForm((f) => ({ ...f, vehicleModelId: v }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar modelo" /></SelectTrigger>
                <SelectContent>
                  {models?.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>{m.name} ({m.brandName})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label>Placas</Label>
                <Input value={form.vehiclePlate} onChange={(e) => setForm((f) => ({ ...f, vehiclePlate: e.target.value }))} placeholder="ABC-123" />
              </div>
              <div className="grid gap-2">
                <Label>Año</Label>
                <Input type="number" value={form.vehicleYear} onChange={(e) => setForm((f) => ({ ...f, vehicleYear: e.target.value }))} placeholder="2020" />
              </div>
              <div className="grid gap-2">
                <Label>VIN</Label>
                <Input value={form.vehicleVin} onChange={(e) => setForm((f) => ({ ...f, vehicleVin: e.target.value }))} placeholder="1HGCM..." />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Notas</Label>
              <Textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Observaciones del cliente..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={createQuote.isPending}>Crear Cotización</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
