import { useState } from "react";
import {
  useListCustomers,
  useCreateCustomer,
  useUpdateCustomer,
  useDeleteCustomer,
  getListCustomersQueryKey,
} from "@workspace/api-client-react";
import type { Customer, CreateCustomerRequest, UpdateCustomerRequest } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash2, UserPlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

type Mode = "create" | "edit" | "delete" | null;

export default function Clientes() {
  const { data: customers, isLoading } = useListCustomers();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [mode, setMode] = useState<Mode>(null);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [form, setForm] = useState<Partial<CreateCustomerRequest> & { birthDate?: string | Date | null }>({});

  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const remove = useDeleteCustomer();

  function openCreate() {
    setForm({});
    setSelected(null);
    setMode("create");
  }

  function openEdit(c: Customer) {
    setForm({ firstName: c.firstName, lastName: c.lastName, email: c.email ?? "", phone: c.phone ?? "", workPhone: c.workPhone ?? "", address: c.address ?? "", birthDate: c.birthDate ? c.birthDate.slice(0, 10) : "" });
    setSelected(c);
    setMode("edit");
  }

  function openDelete(c: Customer) {
    setSelected(c);
    setMode("delete");
  }

  function closeDialog() {
    setMode(null);
    setSelected(null);
    setForm({});
  }

  function invalidate() {
    qc.invalidateQueries({ queryKey: getListCustomersQueryKey() });
  }

  function handleSave() {
    if (!form.firstName || !form.lastName) {
      toast({ title: "Nombre y apellido son requeridos", variant: "destructive" });
      return;
    }
    if (mode === "create") {
      create.mutate({ data: form as CreateCustomerRequest }, {
        onSuccess: () => { invalidate(); closeDialog(); toast({ title: "Cliente creado exitosamente" }); },
        onError: () => toast({ title: "Error al crear cliente", variant: "destructive" }),
      });
    } else if (mode === "edit" && selected) {
      const upd: UpdateCustomerRequest = {
        firstName: form.firstName,
        lastName: form.lastName,
        birthDate: form.birthDate ? new Date(form.birthDate).toISOString() : null,
        email: form.email || null,
        phone: form.phone || null,
        workPhone: form.workPhone || null,
        address: form.address || null,
      };
      update.mutate({ id: selected.id, data: upd }, {
        onSuccess: () => { invalidate(); closeDialog(); toast({ title: "Cliente actualizado" }); },
        onError: (e: any) => toast({
          title: "Error al actualizar",
          description: e?.data?.details?.[0]?.path?.length
            ? `Campo ${e.data.details[0].path.join(".")}: ${e.data.details[0].message}`
            : e?.data?.error ?? "Revise los datos capturados e intente de nuevo.",
          variant: "destructive",
        }),
      });
    }
  }

  function handleDelete() {
    if (!selected) return;
    remove.mutate({ id: selected.id }, {
      onSuccess: () => { invalidate(); closeDialog(); toast({ title: "Cliente desactivado" }); },
      onError: () => toast({ title: "Error al desactivar", variant: "destructive" }),
    });
  }

  if (isLoading) return <div className="p-8">Cargando clientes...</div>;

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Clientes</h2>
          <p className="text-muted-foreground mt-2">Directorio de clientes del taller</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <UserPlus className="h-4 w-4" /> Nuevo Cliente
        </Button>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Fecha de Cumpleaños</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead>Teléfono de trabajo</TableHead>
              <TableHead>Dirección</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers?.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                  No hay clientes registrados.
                </TableCell>
              </TableRow>
            )}
            {customers?.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.firstName} {c.lastName}</TableCell>
                <TableCell>{c.birthDate ? new Date(c.birthDate).toLocaleDateString("es-MX") : "-"}</TableCell>
                <TableCell>{c.email || "-"}</TableCell>
                <TableCell>{c.phone || "-"}</TableCell>
                <TableCell>{c.workPhone || "-"}</TableCell>
                <TableCell>{c.address || "-"}</TableCell>
                <TableCell>
                  <Badge variant={c.isActive ? "default" : "secondary"}>
                    {c.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openDelete(c)} className="text-destructive hover:text-destructive">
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
            <DialogTitle>{mode === "create" ? "Nuevo Cliente" : "Editar Cliente"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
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
              <Label>Fecha de Cumpleaños</Label>
              <Input type="date" value={form.birthDate ?? ""} onChange={(e) => setForm((f) => ({ ...f, birthDate: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input type="email" value={form.email ?? ""} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Teléfono</Label>
              <Input value={form.phone ?? ""} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Teléfono de trabajo</Label>
              <Input value={form.workPhone ?? ""} onChange={(e) => setForm((f) => ({ ...f, workPhone: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>Dirección</Label>
              <Textarea value={form.address ?? ""} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} rows={2} />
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
            <DialogTitle>Desactivar Cliente</DialogTitle>
          </DialogHeader>
          <p>¿Está seguro que desea desactivar a <strong>{selected?.firstName} {selected?.lastName}</strong>?</p>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={remove.isPending}>Desactivar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
