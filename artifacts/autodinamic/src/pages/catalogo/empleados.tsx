import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useListEmployees,
  useCreateEmployee,
  useUpdateEmployee,
  useDeleteEmployee,
  getListEmployeesQueryKey,
  ApiError,
} from "@workspace/api-client-react";
import type { Employee, CreateEmployeeRequest, UpdateEmployeeRequest } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash2, Plus, UserPlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

type Mode = "create" | "edit" | "delete" | null;

export default function Empleados() {
  const { data: employees, isLoading } = useListEmployees();
  const { data: classifications } = useQuery({
    queryKey: ["employee-classifications"],
    queryFn: async () => {
      const res = await fetch("/api/employee-classifications", { credentials: "include" });
      if (!res.ok) throw new Error("No se pudieron cargar las clasificaciones");
      return (await res.json()) as Array<{ id: number; name: string }>;
    },
  });
  const qc = useQueryClient();
  const { toast } = useToast();

  const [mode, setMode] = useState<Mode>(null);
  const [selected, setSelected] = useState<Employee | null>(null);
  const [form, setForm] = useState<Partial<CreateEmployeeRequest>>({});

  const create = useCreateEmployee();
  const update = useUpdateEmployee();
  const remove = useDeleteEmployee();

  function openCreate() {
    setForm({});
    setSelected(null);
    setMode("create");
  }

  function openEdit(emp: Employee) {
    setForm({
      employeeNumber: emp.employeeNumber,
      firstName: emp.firstName,
      lastName: emp.lastName,
      classification: emp.classification as UpdateEmployeeRequest["classification"],
      email: emp.email ?? "",
      phone: emp.phone ?? "",
    });
    setSelected(emp);
    setMode("edit");
  }

  function openDelete(emp: Employee) {
    setSelected(emp);
    setMode("delete");
  }

  function closeDialog() {
    setMode(null);
    setSelected(null);
    setForm({});
  }

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListEmployeesQueryKey() });
  }

  function handleSave() {
    if (!form.employeeNumber || !form.firstName || !form.lastName || !form.classification) {
      toast({ title: "Campos requeridos", description: "Por favor complete todos los campos obligatorios.", variant: "destructive" });
      return;
    }
    if (mode === "create") {
      create.mutate({ data: form as CreateEmployeeRequest }, {
        onSuccess: () => { invalidate(); closeDialog(); toast({ title: "Empleado creado exitosamente" }); },
        onError: () => toast({ title: "Error al crear empleado", variant: "destructive" }),
      });
    } else if (mode === "edit" && selected) {
      const upd: UpdateEmployeeRequest = {
        firstName: form.firstName,
        lastName: form.lastName,
        classification: form.classification as UpdateEmployeeRequest["classification"],
        email: form.email || null,
        phone: form.phone || null,
      };
      update.mutate({ id: selected.id, data: upd }, {
        onSuccess: () => { invalidate(); closeDialog(); toast({ title: "Empleado actualizado exitosamente" }); },
        onError: () => toast({ title: "Error al actualizar", variant: "destructive" }),
      });
    }
  }

  function handleDelete() {
    if (!selected) return;
    remove.mutate({ id: selected.id }, {
      onSuccess: () => { invalidate(); closeDialog(); toast({ title: selected.isActive ? "Empleado desactivado" : "Empleado eliminado definitivamente" }); },
      onError: (err: unknown) => {
        const message = err instanceof Error ? err.message : "No se pudo completar la operación";
        toast({ title: "Error al eliminar/desactivar", description: message, variant: "destructive" });
      },
    });
  }

  if (isLoading) return <div className="p-8">Cargando empleados...</div>;

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Empleados</h2>
          <p className="text-muted-foreground mt-2">Gestión de personal del taller</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <UserPlus className="h-4 w-4" /> Nuevo Empleado
        </Button>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Clasificación</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees?.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No hay empleados registrados.
                </TableCell>
              </TableRow>
            )}
            {employees?.map((emp) => (
              <TableRow key={emp.id}>
                <TableCell className="font-medium">{emp.employeeNumber}</TableCell>
                <TableCell>{emp.firstName} {emp.lastName}</TableCell>
                <TableCell>
                  <Badge variant="outline">{emp.classification}</Badge>
                </TableCell>
                <TableCell>{emp.email || "-"}</TableCell>
                <TableCell>{emp.phone || "-"}</TableCell>
                <TableCell>
                  <Badge variant={emp.isActive ? "default" : "secondary"}>
                    {emp.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(emp)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openDelete(emp)} className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={mode === "create" || mode === "edit"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Nuevo Empleado" : "Editar Empleado"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {mode === "create" && (
              <div className="grid gap-2">
                <Label>Número de Empleado *</Label>
                <Input value={form.employeeNumber ?? ""} onChange={(e) => setForm((f) => ({ ...f, employeeNumber: e.target.value }))} placeholder="EMP006" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Nombre *</Label>
                <Input value={form.firstName ?? ""} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} />
              </div>
              <div className="grid gap-2">
                <Label>Apellido *</Label>
                <Input value={form.lastName ?? ""} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Clasificación *</Label>
              <Select value={form.classification ?? ""} onValueChange={(v) => setForm((f) => ({ ...f, classification: v as UpdateEmployeeRequest["classification"] }))}>
                <SelectTrigger><SelectValue placeholder="Seleccionar clasificación" /></SelectTrigger>
                <SelectContent>
                  {classifications?.map((c: { id: number; name: string }) => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input type="email" value={form.email ?? ""} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Teléfono</Label>
              <Input value={form.phone ?? ""} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancelar</Button>
            <Button onClick={handleSave} disabled={create.isPending || update.isPending}>
              {mode === "create" ? "Crear" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={mode === "delete"} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.isActive ? "Desactivar Empleado" : "Eliminar Empleado del Sistema"}</DialogTitle>
          </DialogHeader>
          <p>
            {selected?.isActive
              ? <>¿Está seguro que desea desactivar a <strong>{selected?.firstName} {selected?.lastName}</strong>? El registro permanecerá en el sistema como inactivo.</>
              : <>¿Está seguro que desea eliminar definitivamente a <strong>{selected?.firstName} {selected?.lastName}</strong>? Esta acción no se puede deshacer.</>}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={remove.isPending}>
              {selected?.isActive ? "Desactivar" : "Eliminar definitivamente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
