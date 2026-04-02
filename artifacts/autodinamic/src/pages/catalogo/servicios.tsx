import { useState } from "react";
import {
  useListServices, useCreateService, useUpdateService, useDeleteService,
  getListServicesQueryKey,
  useListServiceDetails, useCreateServiceDetail, useUpdateServiceDetail, useDeleteServiceDetail,
  getListServiceDetailsQueryKey,
  useListVehicleModels, useListVehicleCategories,
} from "@workspace/api-client-react";
import type { ServiceMaster, ServiceDetail } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash2, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

type SvcForm = { code: string; name: string; description: string };
type SdForm = { serviceId: string; modelId: string; categoryId: string; basePrice: string; estimatedHours: string };

export default function Servicios() {
  const { data: services } = useListServices();
  const { data: serviceDetails } = useListServiceDetails({});
  const { data: models } = useListVehicleModels({});
  const { data: categories } = useListVehicleCategories();
  const qc = useQueryClient();
  const { toast } = useToast();

  const createSvc = useCreateService();
  const updateSvc = useUpdateService();
  const deleteSvc = useDeleteService();
  const createSd = useCreateServiceDetail();
  const updateSd = useUpdateServiceDetail();
  const deleteSd = useDeleteServiceDetail();

  const [svcDialog, setSvcDialog] = useState<{ mode: "create" | "edit" | "delete" | null; item?: ServiceMaster; form: SvcForm }>({ mode: null, form: { code: "", name: "", description: "" } });
  const [sdDialog, setSdDialog] = useState<{ mode: "create" | "edit" | "delete" | null; item?: ServiceDetail; form: SdForm }>({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListServicesQueryKey() });
    qc.invalidateQueries({ queryKey: getListServiceDetailsQueryKey({}) });
  }

  function saveSvc() {
    if (!svcDialog.form.code || !svcDialog.form.name) { toast({ title: "Código y nombre son requeridos", variant: "destructive" }); return; }
    if (svcDialog.mode === "create") {
      createSvc.mutate({ data: { code: svcDialog.form.code, name: svcDialog.form.name, description: svcDialog.form.description || null } }, {
        onSuccess: () => { invalidate(); setSvcDialog({ mode: null, form: { code: "", name: "", description: "" } }); toast({ title: "Servicio creado" }); },
        onError: () => toast({ title: "Error al crear servicio", variant: "destructive" }),
      });
    } else if (svcDialog.item) {
      updateSvc.mutate({ id: svcDialog.item.id, data: { code: svcDialog.form.code, name: svcDialog.form.name, description: svcDialog.form.description || null } }, {
        onSuccess: () => { invalidate(); setSvcDialog({ mode: null, form: { code: "", name: "", description: "" } }); toast({ title: "Servicio actualizado" }); },
        onError: () => toast({ title: "Error al actualizar", variant: "destructive" }),
      });
    }
  }

  function confirmDeleteSvc() {
    if (!svcDialog.item) return;
    deleteSvc.mutate({ id: svcDialog.item.id }, {
      onSuccess: () => { invalidate(); setSvcDialog({ mode: null, form: { code: "", name: "", description: "" } }); toast({ title: "Servicio desactivado" }); },
      onError: () => toast({ title: "Error al desactivar", variant: "destructive" }),
    });
  }

  function saveSd() {
    if (!sdDialog.form.serviceId || !sdDialog.form.modelId || !sdDialog.form.categoryId || !sdDialog.form.basePrice) {
      toast({ title: "Todos los campos marcados son requeridos", variant: "destructive" }); return;
    }
    const payload = {
      serviceId: parseInt(sdDialog.form.serviceId),
      modelId: parseInt(sdDialog.form.modelId),
      categoryId: parseInt(sdDialog.form.categoryId),
      basePrice: sdDialog.form.basePrice,
      estimatedHours: sdDialog.form.estimatedHours || null,
    };
    if (sdDialog.mode === "create") {
      createSd.mutate({ data: payload }, {
        onSuccess: () => { invalidate(); setSdDialog({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } }); toast({ title: "Detalle creado" }); },
        onError: () => toast({ title: "Error al crear detalle", variant: "destructive" }),
      });
    } else if (sdDialog.item) {
      updateSd.mutate({ id: sdDialog.item.id, data: payload }, {
        onSuccess: () => { invalidate(); setSdDialog({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } }); toast({ title: "Detalle actualizado" }); },
        onError: () => toast({ title: "Error al actualizar", variant: "destructive" }),
      });
    }
  }

  function confirmDeleteSd() {
    if (!sdDialog.item) return;
    deleteSd.mutate({ id: sdDialog.item.id }, {
      onSuccess: () => { invalidate(); setSdDialog({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } }); toast({ title: "Detalle desactivado" }); },
      onError: () => toast({ title: "Error al desactivar", variant: "destructive" }),
    });
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Catálogo de Servicios</h2>
        <p className="text-muted-foreground mt-2">Servicios maestros y precios por modelo</p>
      </div>

      <Tabs defaultValue="maestros" className="w-full">
        <TabsList>
          <TabsTrigger value="maestros">Servicios Maestros</TabsTrigger>
          <TabsTrigger value="detalles">Precios y Tiempos</TabsTrigger>
        </TabsList>

        <TabsContent value="maestros" className="mt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setSvcDialog({ mode: "create", form: { code: "", name: "", description: "" } })} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Servicio
            </Button>
          </div>
          <div className="border rounded-md bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services?.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.code}</TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.description || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={s.isActive ? "default" : "secondary"}>{s.isActive ? "Activo" : "Inactivo"}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => setSvcDialog({ mode: "edit", item: s, form: { code: s.code, name: s.name, description: s.description ?? "" } })}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                        onClick={() => setSvcDialog({ mode: "delete", item: s, form: { code: "", name: "", description: "" } })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="detalles" className="mt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setSdDialog({ mode: "create", form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } })} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Detalle
            </Button>
          </div>
          <div className="border rounded-md bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Servicio</TableHead>
                  <TableHead>Modelo</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Precio Base</TableHead>
                  <TableHead>Horas Est.</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {serviceDetails?.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.serviceName}</TableCell>
                    <TableCell>{d.modelName} ({d.brandName})</TableCell>
                    <TableCell>{d.categoryName}</TableCell>
                    <TableCell>${d.basePrice}</TableCell>
                    <TableCell>{d.estimatedHours || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={d.isActive ? "default" : "secondary"}>{d.isActive ? "Activo" : "Inactivo"}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => setSdDialog({ mode: "edit", item: d, form: { serviceId: String(d.serviceId), modelId: String(d.modelId), categoryId: String(d.categoryId), basePrice: d.basePrice, estimatedHours: d.estimatedHours ?? "" } })}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                        onClick={() => setSdDialog({ mode: "delete", item: d, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={svcDialog.mode === "create" || svcDialog.mode === "edit"} onOpenChange={(open) => !open && setSvcDialog({ mode: null, form: { code: "", name: "", description: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{svcDialog.mode === "create" ? "Nuevo Servicio" : "Editar Servicio"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Código *</Label>
              <Input value={svcDialog.form.code} onChange={(e) => setSvcDialog((d) => ({ ...d, form: { ...d.form, code: e.target.value } }))} placeholder="SVC006" />
            </div>
            <div className="grid gap-2">
              <Label>Nombre *</Label>
              <Input value={svcDialog.form.name} onChange={(e) => setSvcDialog((d) => ({ ...d, form: { ...d.form, name: e.target.value } }))} />
            </div>
            <div className="grid gap-2">
              <Label>Descripción</Label>
              <Textarea value={svcDialog.form.description} onChange={(e) => setSvcDialog((d) => ({ ...d, form: { ...d.form, description: e.target.value } }))} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSvcDialog({ mode: null, form: { code: "", name: "", description: "" } })}>Cancelar</Button>
            <Button onClick={saveSvc} disabled={createSvc.isPending || updateSvc.isPending}>{svcDialog.mode === "create" ? "Crear" : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={svcDialog.mode === "delete"} onOpenChange={(open) => !open && setSvcDialog({ mode: null, form: { code: "", name: "", description: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Desactivar Servicio</DialogTitle></DialogHeader>
          <p>¿Desactivar el servicio <strong>{svcDialog.item?.name}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSvcDialog({ mode: null, form: { code: "", name: "", description: "" } })}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmDeleteSvc} disabled={deleteSvc.isPending}>Desactivar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={sdDialog.mode === "create" || sdDialog.mode === "edit"} onOpenChange={(open) => !open && setSdDialog({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{sdDialog.mode === "create" ? "Nuevo Detalle de Precio" : "Editar Detalle"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Servicio *</Label>
              <Select value={sdDialog.form.serviceId} onValueChange={(v) => setSdDialog((d) => ({ ...d, form: { ...d.form, serviceId: v } }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar servicio" /></SelectTrigger>
                <SelectContent>
                  {services?.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Modelo *</Label>
              <Select value={sdDialog.form.modelId} onValueChange={(v) => setSdDialog((d) => ({ ...d, form: { ...d.form, modelId: v } }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar modelo" /></SelectTrigger>
                <SelectContent>
                  {models?.map((m) => <SelectItem key={m.id} value={String(m.id)}>{m.name} - {m.brandName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Categoría *</Label>
              <Select value={sdDialog.form.categoryId} onValueChange={(v) => setSdDialog((d) => ({ ...d, form: { ...d.form, categoryId: v } }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar categoría" /></SelectTrigger>
                <SelectContent>
                  {categories?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Precio Base (MXN) *</Label>
                <Input type="number" step="0.01" value={sdDialog.form.basePrice} onChange={(e) => setSdDialog((d) => ({ ...d, form: { ...d.form, basePrice: e.target.value } }))} placeholder="500.00" />
              </div>
              <div className="grid gap-2">
                <Label>Horas Estimadas</Label>
                <Input type="number" step="0.5" value={sdDialog.form.estimatedHours} onChange={(e) => setSdDialog((d) => ({ ...d, form: { ...d.form, estimatedHours: e.target.value } }))} placeholder="2.0" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSdDialog({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } })}>Cancelar</Button>
            <Button onClick={saveSd} disabled={createSd.isPending || updateSd.isPending}>{sdDialog.mode === "create" ? "Crear" : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={sdDialog.mode === "delete"} onOpenChange={(open) => !open && setSdDialog({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Desactivar Detalle</DialogTitle></DialogHeader>
          <p>¿Desactivar el detalle de precio para <strong>{sdDialog.item?.serviceName}</strong> - {sdDialog.item?.modelName}?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSdDialog({ mode: null, form: { serviceId: "", modelId: "", categoryId: "", basePrice: "", estimatedHours: "" } })}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmDeleteSd} disabled={deleteSd.isPending}>Desactivar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
