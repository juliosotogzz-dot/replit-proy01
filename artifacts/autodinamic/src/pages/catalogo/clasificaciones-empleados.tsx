import { useEffect, useState } from "react";
import type { EmployeeClassification, CreateEmployeeClassificationRequest } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash2, Plus, Tag } from "lucide-react";

type Mode = "create" | "edit" | "delete" | null;

export default function ClasificacionesEmpleados() {
  const [clasificaciones, setClasificaciones] = useState<EmployeeClassification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [mode, setMode] = useState<Mode>(null);
  const [selected, setSelected] = useState<EmployeeClassification | null>(null);
  const [form, setForm] = useState<Partial<CreateEmployeeClassificationRequest>>({});

  async function loadClasificaciones() {
    setIsLoading(true);
    try {
      const res = await fetch("/api/employee-classifications", { credentials: "include" });
      if (!res.ok) throw new Error("No se pudieron cargar las clasificaciones");
      setClasificaciones(await res.json());
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadClasificaciones();
  }, []);

  function openCreate() {
    setForm({});
    setSelected(null);
    setMode("create");
  }

  function openEdit(item: EmployeeClassification) {
    setForm({ name: item.name, description: item.description ?? "" });
    setSelected(item);
    setMode("edit");
  }

  function openDelete(item: EmployeeClassification) {
    setSelected(item);
    setMode("delete");
  }

  function closeDialog() {
    setMode(null);
    setSelected(null);
    setForm({});
  }

  function handleSave() {
    if (!form.name) {
      toast({ title: "El nombre es requerido", variant: "destructive" });
      return;
    }
    const data: CreateEmployeeClassificationRequest = { name: form.name, description: form.description ?? undefined };
    const method = mode === "create" ? "POST" : "PUT";
    const url = mode === "create" ? "/api/employee-classifications" : `/api/employee-classifications/${selected?.id}`;
    if (mode === "create") {
      fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Error");
          await loadClasificaciones();
          closeDialog();
          toast({ title: "Clasificación creada exitosamente" });
        })
        .catch(() => toast({ title: "Error al crear clasificación", variant: "destructive" }));
    } else if (mode === "edit" && selected) {
      fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Error");
          await loadClasificaciones();
          closeDialog();
          toast({ title: "Clasificación actualizada" });
        })
        .catch(() => toast({ title: "Error al actualizar clasificación", variant: "destructive" }));
    }
  }

  function handleDelete() {
    if (!selected) return;
    fetch(`/api/employee-classifications/${selected.id}`, {
      method: "DELETE",
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Error");
        await loadClasificaciones();
        closeDialog();
        toast({ title: "Clasificación eliminada" });
      })
      .catch(() => toast({ title: "Error al eliminar clasificación", variant: "destructive" }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Clasificaciones de Empleados</h1>
          <p className="text-muted-foreground">Gestión del catálogo de clasificaciones laborales</p>
        </div>
        <Button onClick={openCreate} className="bg-orange-500 hover:bg-orange-600 text-white gap-2">
          <Plus className="h-4 w-4" />
          Nueva Clasificación
        </Button>
      </div>

      <div className="rounded-lg border shadow-sm bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Nombre</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Fecha Creación</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  Cargando clasificaciones...
                </TableCell>
              </TableRow>
            ) : clasificaciones && clasificaciones.length > 0 ? (
              clasificaciones.map((item: EmployeeClassification) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-orange-500" />
                      {item.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.description ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(item.createdAt).toLocaleDateString("es-MX")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700" onClick={() => openDelete(item)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No hay clasificaciones registradas. Cree la primera.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={mode === "create" || mode === "edit"} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Nueva Clasificación" : "Editar Clasificación"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="name">Nombre *</Label>
              <Input
                id="name"
                value={form.name ?? ""}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ej. Mecánico, Supervisor..."
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="description">Descripción</Label>
              <Input
                id="description"
                value={form.description ?? ""}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Descripción opcional"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancelar</Button>
            <Button onClick={handleSave} className="bg-orange-500 hover:bg-orange-600 text-white">
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={mode === "delete"} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar Clasificación</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground py-2">
            ¿Está seguro que desea eliminar la clasificación <strong>{selected?.name}</strong>?
            Esta acción no se puede deshacer.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
