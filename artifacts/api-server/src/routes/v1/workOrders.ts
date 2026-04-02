import { Router, type IRouter } from "express";
import {
  db,
  workOrders,
  workOrderItems,
  workOrderItemMechanics,
  workOrderServicesCompleted,
  quotes,
  quoteItems,
  customers,
  vehicleModels,
  employees,
  servicesMaster,
} from "@workspace/db";
import { eq, and, sql, count } from "drizzle-orm";
import { requiresRole } from "../../middleware/auth";

const router: IRouter = Router();

function generateOrderNumber() {
  const now = new Date();
  return `OT-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Date.now().toString().slice(-5)}`;
}

async function getWorkOrderDetail(id: number) {
  const [wo] = await db
    .select({
      id: workOrders.id,
      orderNumber: workOrders.orderNumber,
      quoteId: workOrders.quoteId,
      quoteNumber: quotes.quoteNumber,
      customerId: workOrders.customerId,
      customerName: sql<string>`${customers.firstName} || ' ' || ${customers.lastName}`,
      vehicleModelId: workOrders.vehicleModelId,
      vehicleModelName: vehicleModels.name,
      vehiclePlate: workOrders.vehiclePlate,
      vehicleYear: workOrders.vehicleYear,
      vehicleVin: workOrders.vehicleVin,
      status: workOrders.status,
      notes: workOrders.notes,
      totalAmount: workOrders.totalAmount,
      createdById: workOrders.createdById,
      createdByName: sql<string>`e_created.first_name || ' ' || e_created.last_name`,
      closedById: workOrders.closedById,
      closedByName: sql<string>`e_closed.first_name || ' ' || e_closed.last_name`,
      closedAt: workOrders.closedAt,
      createdAt: workOrders.createdAt,
      updatedAt: workOrders.updatedAt,
    })
    .from(workOrders)
    .leftJoin(quotes, eq(workOrders.quoteId, quotes.id))
    .leftJoin(customers, eq(workOrders.customerId, customers.id))
    .leftJoin(vehicleModels, eq(workOrders.vehicleModelId, vehicleModels.id))
    .leftJoin(sql`${employees} as e_created`, sql`${workOrders.createdById} = e_created.id`)
    .leftJoin(sql`${employees} as e_closed`, sql`${workOrders.closedById} = e_closed.id`)
    .where(eq(workOrders.id, id));

  if (!wo) return null;

  const items = await db
    .select({
      id: workOrderItems.id,
      workOrderId: workOrderItems.workOrderId,
      serviceId: workOrderItems.serviceId,
      serviceName: servicesMaster.name,
      description: workOrderItems.description,
      unitPrice: workOrderItems.unitPrice,
      quantity: workOrderItems.quantity,
      subtotal: workOrderItems.subtotal,
      isCompleted: workOrderItems.isCompleted,
      completedAt: workOrderItems.completedAt,
      createdAt: workOrderItems.createdAt,
    })
    .from(workOrderItems)
    .leftJoin(servicesMaster, eq(workOrderItems.serviceId, servicesMaster.id))
    .where(eq(workOrderItems.workOrderId, id))
    .orderBy(workOrderItems.id);

  const itemsWithMechanics = await Promise.all(
    items.map(async (item) => {
      const mechanics = await db
        .select({
          mechanicId: workOrderItemMechanics.mechanicId,
          mechanicName: sql<string>`${employees.firstName} || ' ' || ${employees.lastName}`,
          employeeNumber: employees.employeeNumber,
          assignedAt: workOrderItemMechanics.assignedAt,
        })
        .from(workOrderItemMechanics)
        .leftJoin(employees, eq(workOrderItemMechanics.mechanicId, employees.id))
        .where(eq(workOrderItemMechanics.workOrderItemId, item.id));

      return { ...item, mechanics };
    })
  );

  return { ...wo, items: itemsWithMechanics };
}

router.get("/work-orders", async (req, res) => {
  const { status, customerId } = req.query;

  const rows = await db
    .select({
      id: workOrders.id,
      orderNumber: workOrders.orderNumber,
      quoteId: workOrders.quoteId,
      quoteNumber: quotes.quoteNumber,
      customerId: workOrders.customerId,
      customerName: sql<string>`${customers.firstName} || ' ' || ${customers.lastName}`,
      vehicleModelId: workOrders.vehicleModelId,
      vehicleModelName: vehicleModels.name,
      vehiclePlate: workOrders.vehiclePlate,
      status: workOrders.status,
      totalAmount: workOrders.totalAmount,
      createdAt: workOrders.createdAt,
      updatedAt: workOrders.updatedAt,
    })
    .from(workOrders)
    .leftJoin(quotes, eq(workOrders.quoteId, quotes.id))
    .leftJoin(customers, eq(workOrders.customerId, customers.id))
    .leftJoin(vehicleModels, eq(workOrders.vehicleModelId, vehicleModels.id))
    .where(
      and(
        status ? eq(workOrders.status, String(status) as "Abierta" | "En Proceso" | "Cerrada") : undefined,
        customerId ? eq(workOrders.customerId, parseInt(String(customerId))) : undefined
      )
    )
    .orderBy(sql`${workOrders.createdAt} desc`);

  const withCounts = await Promise.all(
    rows.map(async (row) => {
      const [totalCount] = await db
        .select({ count: count() })
        .from(workOrderItems)
        .where(eq(workOrderItems.workOrderId, row.id));

      const [completedCount] = await db
        .select({ count: count() })
        .from(workOrderItems)
        .where(and(eq(workOrderItems.workOrderId, row.id), eq(workOrderItems.isCompleted, true)));

      return {
        ...row,
        completedCount: completedCount?.count ?? 0,
        totalCount: totalCount?.count ?? 0,
      };
    })
  );

  res.json(withCounts);
});

router.post(
  "/work-orders",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const { quoteId } = req.body;
    if (!quoteId) {
      res.status(400).json({ error: "Cotización es requerida" });
      return;
    }

    const createdById = req.session.employeeId!;

    const [quote] = await db.select().from(quotes).where(eq(quotes.id, quoteId)).limit(1);
    if (!quote) { res.status(404).json({ error: "Cotización no encontrada" }); return; }

    if (quote.status !== "Aprobada") {
      res.status(400).json({ error: "Solo se puede crear una orden de trabajo a partir de una cotización aprobada" });
      return;
    }

    const [existingOrder] = await db.select({ id: workOrders.id }).from(workOrders).where(eq(workOrders.quoteId, quoteId)).limit(1);
    if (existingOrder) {
      res.status(409).json({ error: "Ya existe una orden de trabajo para esta cotización" });
      return;
    }

    const [wo] = await db
      .insert(workOrders)
      .values({
        orderNumber: generateOrderNumber(),
        quoteId: quote.id,
        customerId: quote.customerId,
        vehicleModelId: quote.vehicleModelId,
        vehiclePlate: quote.vehiclePlate,
        vehicleYear: quote.vehicleYear,
        vehicleVin: quote.vehicleVin,
        status: "Abierta",
        totalAmount: quote.totalAmount,
        createdById,
      })
      .returning();

    const sourceItems = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, quoteId));
    for (const item of sourceItems) {
      await db.insert(workOrderItems).values({
        workOrderId: wo.id,
        serviceId: item.serviceId,
        description: item.description,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        subtotal: item.subtotal,
      });
    }

    const detail = await getWorkOrderDetail(wo.id);
    res.status(201).json(detail);
  }
);

router.get("/work-orders/:id", async (req, res) => {
  const id = parseInt(req.params.id as string);
  const detail = await getWorkOrderDetail(id);
  if (!detail) { res.status(404).json({ error: "Orden de trabajo no encontrada" }); return; }
  res.json(detail);
});

router.post(
  "/work-orders/:id/close",
  requiresRole("Administrador", "Supervisor"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    const closedById = req.session.employeeId!;

    const [wo] = await db.select().from(workOrders).where(eq(workOrders.id, id)).limit(1);
    if (!wo) { res.status(404).json({ error: "Orden no encontrada" }); return; }
    if (wo.status === "Cerrada") { res.status(400).json({ error: "La orden ya está cerrada" }); return; }

    const allItems = await db.select().from(workOrderItems).where(eq(workOrderItems.workOrderId, id));
    const hasIncomplete = allItems.some((item) => !item.isCompleted);
    if (hasIncomplete) {
      res.status(400).json({ error: "No se puede cerrar la orden: existen servicios sin completar" });
      return;
    }

    await db.update(workOrders).set({
      status: "Cerrada",
      closedById,
      closedAt: new Date(),
      updatedAt: new Date(),
    }).where(eq(workOrders.id, id));

    const detail = await getWorkOrderDetail(id);
    res.json(detail);
  }
);

router.post(
  "/work-orders/:id/items/:itemId/mechanics",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const orderId = parseInt(req.params.id as string);
    const itemId = parseInt(req.params.itemId as string);
    const { mechanicId } = req.body;

    if (!mechanicId) { res.status(400).json({ error: "Mecánico es requerido" }); return; }

    const existingItem = await db.select({ id: workOrderItems.id }).from(workOrderItems)
      .where(and(eq(workOrderItems.id, itemId), eq(workOrderItems.workOrderId, orderId)))
      .limit(1);
    if (!existingItem[0]) { res.status(404).json({ error: "Item no encontrado en esta orden" }); return; }

    const mech = await db.select({ id: employees.id, classification: employees.classification }).from(employees).where(eq(employees.id, mechanicId)).limit(1);
    if (!mech[0]) { res.status(404).json({ error: "Empleado no encontrado" }); return; }
    if (mech[0].classification !== "Mecánico") {
      res.status(400).json({ error: "Solo se pueden asignar empleados con clasificación Mecánico" });
      return;
    }

    await db.insert(workOrderItemMechanics).values({ workOrderItemId: itemId, mechanicId }).onConflictDoNothing();

    await db.update(workOrders).set({ status: "En Proceso", updatedAt: new Date() }).where(eq(workOrders.id, orderId));

    res.json({ message: "Mecánico asignado" });
  }
);

router.delete(
  "/work-orders/:id/items/:itemId/mechanics/:mechanicId",
  requiresRole("Administrador", "Supervisor"),
  async (req, res) => {
    const orderId = parseInt(req.params.id as string);
    const itemId = parseInt(req.params.itemId as string);
    const mechanicId = parseInt(req.params.mechanicId as string);

    const existingItem = await db.select({ id: workOrderItems.id }).from(workOrderItems)
      .where(and(eq(workOrderItems.id, itemId), eq(workOrderItems.workOrderId, orderId)))
      .limit(1);
    if (!existingItem[0]) { res.status(404).json({ error: "Item no encontrado en esta orden" }); return; }

    await db.delete(workOrderItemMechanics).where(
      and(
        eq(workOrderItemMechanics.workOrderItemId, itemId),
        eq(workOrderItemMechanics.mechanicId, mechanicId)
      )
    );

    res.json({ message: "Mecánico removido" });
  }
);

router.post(
  "/work-orders/:id/items/:itemId/complete",
  requiresRole("Administrador", "Supervisor", "Mecánico"),
  async (req, res) => {
    const orderId = parseInt(req.params.id as string);
    const itemId = parseInt(req.params.itemId as string);

    const [parentOrder] = await db.select({ id: workOrders.id, status: workOrders.status }).from(workOrders).where(eq(workOrders.id, orderId)).limit(1);
    if (!parentOrder) { res.status(404).json({ error: "Orden no encontrada" }); return; }
    if (parentOrder.status === "Cerrada") {
      res.status(400).json({ error: "No se puede completar un servicio en una orden ya cerrada" });
      return;
    }

    const existingItem = await db.select({ id: workOrderItems.id }).from(workOrderItems)
      .where(and(eq(workOrderItems.id, itemId), eq(workOrderItems.workOrderId, orderId)))
      .limit(1);
    if (!existingItem[0]) { res.status(404).json({ error: "Item no encontrado en esta orden" }); return; }

    const completedAt = new Date();
    const [item] = await db
      .update(workOrderItems)
      .set({ isCompleted: true, completedAt })
      .where(and(eq(workOrderItems.id, itemId), eq(workOrderItems.workOrderId, orderId)))
      .returning();

    if (!item) { res.status(404).json({ error: "Item no encontrado" }); return; }

    await db.insert(workOrderServicesCompleted).values({
      workOrderItemId: itemId,
      completedById: req.session.employeeId!,
      completedAt,
    });

    const [svc] = await db.select({ name: servicesMaster.name }).from(servicesMaster).where(eq(servicesMaster.id, item.serviceId)).limit(1);

    const mechanics = await db
      .select({
        mechanicId: workOrderItemMechanics.mechanicId,
        mechanicName: sql<string>`${employees.firstName} || ' ' || ${employees.lastName}`,
        employeeNumber: employees.employeeNumber,
        assignedAt: workOrderItemMechanics.assignedAt,
      })
      .from(workOrderItemMechanics)
      .leftJoin(employees, eq(workOrderItemMechanics.mechanicId, employees.id))
      .where(eq(workOrderItemMechanics.workOrderItemId, itemId));

    res.json({ ...item, serviceName: svc?.name ?? "", mechanics });
  }
);

router.get("/dashboard/summary", async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [openCount] = await db.select({ count: count() }).from(workOrders).where(eq(workOrders.status, "Abierta"));
  const [inProgressCount] = await db.select({ count: count() }).from(workOrders).where(eq(workOrders.status, "En Proceso"));
  const [closedToday] = await db.select({ count: count() }).from(workOrders).where(and(eq(workOrders.status, "Cerrada"), sql`${workOrders.closedAt} >= ${today}`));
  const [pendingQuotes] = await db.select({ count: count() }).from(quotes).where(eq(quotes.status, "Borrador"));
  const [totalCustomers] = await db.select({ count: count() }).from(customers).where(eq(customers.isActive, true));
  const [totalEmployees] = await db.select({ count: count() }).from(employees).where(eq(employees.isActive, true));

  res.json({
    openWorkOrders: openCount?.count ?? 0,
    inProgressWorkOrders: inProgressCount?.count ?? 0,
    closedWorkOrdersToday: closedToday?.count ?? 0,
    pendingQuotes: pendingQuotes?.count ?? 0,
    totalCustomers: totalCustomers?.count ?? 0,
    totalEmployees: totalEmployees?.count ?? 0,
  });
});

export default router;
