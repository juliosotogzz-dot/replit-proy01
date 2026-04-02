import { useState } from "react";
import {
  useListVehicleBrands, useCreateVehicleBrand, useUpdateVehicleBrand, useDeleteVehicleBrand,
  getListVehicleBrandsQueryKey,
  useListVehicleCategories, useCreateVehicleCategory, useUpdateVehicleCategory,
  getListVehicleCategoriesQueryKey,
  useListVehicleModels, useCreateVehicleModel, useUpdateVehicleModel, useDeleteVehicleModel,
  getListVehicleModelsQueryKey,
} from "@workspace/api-client-react";
import type { VehicleBrand, VehicleCategory, VehicleModel } from "@workspace/api-client-react";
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

export default function Vehiculos() {
  const { data: brands } = useListVehicleBrands();
  const { data: categories } = useListVehicleCategories();
  const { data: models } = useListVehicleModels();
  const qc = useQueryClient();
  const { toast } = useToast();

  const createBrand = useCreateVehicleBrand();
  const updateBrand = useUpdateVehicleBrand();
  const deleteBrand = useDeleteVehicleBrand();
  const createCat = useCreateVehicleCategory();
  const updateCat = useUpdateVehicleCategory();
  const createModel = useCreateVehicleModel();
  const updateModel = useUpdateVehicleModel();
  const deleteModel = useDeleteVehicleModel();

  const [brandDialog, setBrandDialog] = useState<{ mode: "create" | "edit" | null; item?: VehicleBrand; form: { name: string } }>({ mode: null, form: { name: "" } });
  const [catDialog, setCatDialog] = useState<{ mode: "create" | "edit" | null; item?: VehicleCategory; form: { name: string; description: string } }>({ mode: null, form: { name: "", description: "" } });
  const [modelDialog, setModelDialog] = useState<{ mode: "create" | "edit" | "delete" | null; item?: VehicleModel; form: { name: string; brandId: string; categoryId: string; year: string } }>({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } });

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListVehicleBrandsQueryKey() });
    qc.invalidateQueries({ queryKey: getListVehicleCategoriesQueryKey() });
    qc.invalidateQueries({ queryKey: getListVehicleModelsQueryKey() });
  }

  function saveBrand() {
    if (!brandDialog.form.name) { toast({ title: "Nombre requerido", variant: "destructive" }); return; }
    if (brandDialog.mode === "create") {
      createBrand.mutate({ data: { name: brandDialog.form.name } }, {
        onSuccess: () => { invalidate(); setBrandDialog({ mode: null, form: { name: "" } }); toast({ title: "Marca creada" }); },
        onError: () => toast({ title: "Error al crear marca", variant: "destructive" }),
      });
    } else if (brandDialog.item) {
      updateBrand.mutate({ id: brandDialog.item.id, data: { name: brandDialog.form.name } }, {
        onSuccess: () => { invalidate(); setBrandDialog({ mode: null, form: { name: "" } }); toast({ title: "Marca actualizada" }); },
        onError: () => toast({ title: "Error al actualizar", variant: "destructive" }),
      });
    }
  }

  function saveCat() {
    if (!catDialog.form.name) { toast({ title: "Nombre requerido", variant: "destructive" }); return; }
    if (catDialog.mode === "create") {
      createCat.mutate({ data: { name: catDialog.form.name, description: catDialog.form.description || null } }, {
        onSuccess: () => { invalidate(); setCatDialog({ mode: null, form: { name: "", description: "" } }); toast({ title: "Categoría creada" }); },
        onError: () => toast({ title: "Error al crear categoría", variant: "destructive" }),
      });
    } else if (catDialog.item) {
      updateCat.mutate({ id: catDialog.item.id, data: { name: catDialog.form.name, description: catDialog.form.description || null } }, {
        onSuccess: () => { invalidate(); setCatDialog({ mode: null, form: { name: "", description: "" } }); toast({ title: "Categoría actualizada" }); },
        onError: () => toast({ title: "Error al actualizar", variant: "destructive" }),
      });
    }
  }

  function saveModel() {
    if (!modelDialog.form.name || !modelDialog.form.brandId || !modelDialog.form.categoryId) {
      toast({ title: "Nombre, marca y categoría son requeridos", variant: "destructive" }); return;
    }
    const payload = {
      name: modelDialog.form.name,
      brandId: parseInt(modelDialog.form.brandId),
      categoryId: parseInt(modelDialog.form.categoryId),
      year: modelDialog.form.year ? parseInt(modelDialog.form.year) : null,
    };
    if (modelDialog.mode === "create") {
      createModel.mutate({ data: payload }, {
        onSuccess: () => { invalidate(); setModelDialog({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } }); toast({ title: "Modelo creado" }); },
        onError: () => toast({ title: "Error al crear modelo", variant: "destructive" }),
      });
    } else if (modelDialog.item) {
      updateModel.mutate({ id: modelDialog.item.id, data: payload }, {
        onSuccess: () => { invalidate(); setModelDialog({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } }); toast({ title: "Modelo actualizado" }); },
        onError: () => toast({ title: "Error al actualizar", variant: "destructive" }),
      });
    }
  }

  function confirmDeleteModel() {
    if (!modelDialog.item) return;
    deleteModel.mutate({ id: modelDialog.item.id }, {
      onSuccess: () => { invalidate(); setModelDialog({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } }); toast({ title: "Modelo desactivado" }); },
      onError: () => toast({ title: "Error al desactivar", variant: "destructive" }),
    });
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Catálogo de Vehículos</h2>
        <p className="text-muted-foreground mt-2">Marcas, categorías y modelos soportados</p>
      </div>

      <Tabs defaultValue="marcas" className="w-full">
        <TabsList>
          <TabsTrigger value="marcas">Marcas</TabsTrigger>
          <TabsTrigger value="categorias">Categorías</TabsTrigger>
          <TabsTrigger value="modelos">Modelos</TabsTrigger>
        </TabsList>

        <TabsContent value="marcas" className="mt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setBrandDialog({ mode: "create", form: { name: "" } })} className="gap-2">
              <Plus className="h-4 w-4" /> Nueva Marca
            </Button>
          </div>
          <div className="border rounded-md bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {brands?.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium">{b.name}</TableCell>
                    <TableCell>
                      <Badge variant={b.isActive ? "default" : "secondary"}>{b.isActive ? "Activo" : "Inactivo"}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => setBrandDialog({ mode: "edit", item: b, form: { name: b.name } })}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                        onClick={() => deleteBrand.mutate({ id: b.id }, { onSuccess: () => { invalidate(); toast({ title: "Marca desactivada" }); } })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="categorias" className="mt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setCatDialog({ mode: "create", form: { name: "", description: "" } })} className="gap-2">
              <Plus className="h-4 w-4" /> Nueva Categoría
            </Button>
          </div>
          <div className="border rounded-md bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories?.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.description || "-"}</TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => setCatDialog({ mode: "edit", item: c, form: { name: c.name, description: c.description ?? "" } })}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="modelos" className="mt-6">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setModelDialog({ mode: "create", form: { name: "", brandId: "", categoryId: "", year: "" } })} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Modelo
            </Button>
          </div>
          <div className="border rounded-md bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Marca</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Año</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {models?.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell>{m.brandName}</TableCell>
                    <TableCell>{m.categoryName}</TableCell>
                    <TableCell>{m.year || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={m.isActive ? "default" : "secondary"}>{m.isActive ? "Activo" : "Inactivo"}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" onClick={() => setModelDialog({ mode: "edit", item: m, form: { name: m.name, brandId: String(m.brandId), categoryId: String(m.categoryId), year: m.year ? String(m.year) : "" } })}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"
                        onClick={() => setModelDialog({ mode: "delete", item: m, form: { name: "", brandId: "", categoryId: "", year: "" } })}>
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

      <Dialog open={brandDialog.mode === "create" || brandDialog.mode === "edit"} onOpenChange={(open) => !open && setBrandDialog({ mode: null, form: { name: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{brandDialog.mode === "create" ? "Nueva Marca" : "Editar Marca"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Nombre *</Label>
              <Input value={brandDialog.form.name} onChange={(e) => setBrandDialog((d) => ({ ...d, form: { name: e.target.value } }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBrandDialog({ mode: null, form: { name: "" } })}>Cancelar</Button>
            <Button onClick={saveBrand} disabled={createBrand.isPending || updateBrand.isPending}>{brandDialog.mode === "create" ? "Crear" : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={catDialog.mode === "create" || catDialog.mode === "edit"} onOpenChange={(open) => !open && setCatDialog({ mode: null, form: { name: "", description: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{catDialog.mode === "create" ? "Nueva Categoría" : "Editar Categoría"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Nombre *</Label>
              <Input value={catDialog.form.name} onChange={(e) => setCatDialog((d) => ({ ...d, form: { ...d.form, name: e.target.value } }))} />
            </div>
            <div className="grid gap-2">
              <Label>Descripción</Label>
              <Textarea value={catDialog.form.description} onChange={(e) => setCatDialog((d) => ({ ...d, form: { ...d.form, description: e.target.value } }))} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCatDialog({ mode: null, form: { name: "", description: "" } })}>Cancelar</Button>
            <Button onClick={saveCat} disabled={createCat.isPending || updateCat.isPending}>{catDialog.mode === "create" ? "Crear" : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modelDialog.mode === "create" || modelDialog.mode === "edit"} onOpenChange={(open) => !open && setModelDialog({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>{modelDialog.mode === "create" ? "Nuevo Modelo" : "Editar Modelo"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Nombre *</Label>
              <Input value={modelDialog.form.name} onChange={(e) => setModelDialog((d) => ({ ...d, form: { ...d.form, name: e.target.value } }))} />
            </div>
            <div className="grid gap-2">
              <Label>Marca *</Label>
              <Select value={modelDialog.form.brandId} onValueChange={(v) => setModelDialog((d) => ({ ...d, form: { ...d.form, brandId: v } }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar marca" /></SelectTrigger>
                <SelectContent>
                  {brands?.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Categoría *</Label>
              <Select value={modelDialog.form.categoryId} onValueChange={(v) => setModelDialog((d) => ({ ...d, form: { ...d.form, categoryId: v } }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar categoría" /></SelectTrigger>
                <SelectContent>
                  {categories?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Año</Label>
              <Input type="number" value={modelDialog.form.year} onChange={(e) => setModelDialog((d) => ({ ...d, form: { ...d.form, year: e.target.value } }))} placeholder="2020" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModelDialog({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } })}>Cancelar</Button>
            <Button onClick={saveModel} disabled={createModel.isPending || updateModel.isPending}>{modelDialog.mode === "create" ? "Crear" : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modelDialog.mode === "delete"} onOpenChange={(open) => !open && setModelDialog({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } })}>
        <DialogContent>
          <DialogHeader><DialogTitle>Desactivar Modelo</DialogTitle></DialogHeader>
          <p>¿Está seguro que desea desactivar el modelo <strong>{modelDialog.item?.name}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModelDialog({ mode: null, form: { name: "", brandId: "", categoryId: "", year: "" } })}>Cancelar</Button>
            <Button variant="destructive" onClick={confirmDeleteModel} disabled={deleteModel.isPending}>Desactivar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
