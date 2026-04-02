import { Router, type IRouter } from "express";
import {
  db,
  quotes,
  quoteItems,
  customers,
  vehicleModels,
  employees,
  servicesMaster,
  insertQuoteSchema,
  insertQuoteItemSchema,
} from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requiresRole } from "../../middleware/auth";

const router: IRouter = Router();

async function recalcTotal(quoteId: number) {
  const items = await db.select().from(quoteItems).where(eq(quoteItems.quoteId, quoteId));
  const total = items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
  await db.update(quotes).set({ totalAmount: total.toFixed(2), updatedAt: new Date() }).where(eq(quotes.id, quoteId));
}

async function getQuoteDetail(id: number) {
  const [quote] = await db
    .select({
      id: quotes.id,
      quoteNumber: quotes.quoteNumber,
      customerId: quotes.customerId,
      customerName: sql<string>`${customers.firstName} || ' ' || ${customers.lastName}`,
      vehicleModelId: quotes.vehicleModelId,
      vehicleModelName: vehicleModels.name,
      vehiclePlate: quotes.vehiclePlate,
      vehicleYear: quotes.vehicleYear,
      vehicleVin: quotes.vehicleVin,
      notes: quotes.notes,
      status: quotes.status,
      totalAmount: quotes.totalAmount,
      createdById: quotes.createdById,
      createdByName: sql<string>`${employees.firstName} || ' ' || ${employees.lastName}`,
      createdAt: quotes.createdAt,
      updatedAt: quotes.updatedAt,
    })
    .from(quotes)
    .leftJoin(customers, eq(quotes.customerId, customers.id))
    .leftJoin(vehicleModels, eq(quotes.vehicleModelId, vehicleModels.id))
    .leftJoin(employees, eq(quotes.createdById, employees.id))
    .where(eq(quotes.id, id));

  if (!quote) return null;

  const items = await db
    .select({
      id: quoteItems.id,
      quoteId: quoteItems.quoteId,
      serviceId: quoteItems.serviceId,
      serviceDetailId: quoteItems.serviceDetailId,
      serviceName: servicesMaster.name,
      description: quoteItems.description,
      unitPrice: quoteItems.unitPrice,
      quantity: quoteItems.quantity,
      subtotal: quoteItems.subtotal,
      createdAt: quoteItems.createdAt,
    })
    .from(quoteItems)
    .leftJoin(servicesMaster, eq(quoteItems.serviceId, servicesMaster.id))
    .where(eq(quoteItems.quoteId, id))
    .orderBy(quoteItems.id);

  return { ...quote, items };
}

function generateQuoteNumber() {
  const now = new Date();
  return `COT-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Date.now().toString().slice(-5)}`;
}

router.get("/quotes", async (req, res) => {
  const { status, customerId } = req.query;

  const rows = await db
    .select({
      id: quotes.id,
      quoteNumber: quotes.quoteNumber,
      customerId: quotes.customerId,
      customerName: sql<string>`${customers.firstName} || ' ' || ${customers.lastName}`,
      vehicleModelId: quotes.vehicleModelId,
      vehicleModelName: vehicleModels.name,
      vehiclePlate: quotes.vehiclePlate,
      status: quotes.status,
      totalAmount: quotes.totalAmount,
      createdAt: quotes.createdAt,
      updatedAt: quotes.updatedAt,
    })
    .from(quotes)
    .leftJoin(customers, eq(quotes.customerId, customers.id))
    .leftJoin(vehicleModels, eq(quotes.vehicleModelId, vehicleModels.id))
    .where(
      and(
        status ? eq(quotes.status, String(status) as "Borrador" | "Aprobada" | "Cancelada") : undefined,
        customerId ? eq(quotes.customerId, parseInt(String(customerId))) : undefined
      )
    )
    .orderBy(sql`${quotes.createdAt} desc`);

  res.json(rows);
});

router.post(
  "/quotes",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const createdById = req.session.employeeId!;

    const body = insertQuoteSchema
      .omit({ status: true })
      .extend({ items: insertQuoteItemSchema.omit({ quoteId: true, subtotal: true }).array().optional() })
      .safeParse({ ...req.body, createdById });

    if (!body.success) {
      res.status(400).json({ error: "Datos inválidos", details: body.error.flatten() });
      return;
    }

    const { items, ...quoteData } = body.data;

    const [quote] = await db
      .insert(quotes)
      .values({
        ...quoteData,
        quoteNumber: generateQuoteNumber(),
        status: "Borrador",
        totalAmount: "0",
      })
      .returning();

    if (items && items.length > 0) {
      for (const item of items) {
        const subtotal = (parseFloat(String(item.unitPrice)) * (item.quantity ?? 1)).toFixed(2);
        await db.insert(quoteItems).values({
          quoteId: quote.id,
          serviceId: item.serviceId,
          serviceDetailId: item.serviceDetailId ?? null,
          description: item.description,
          unitPrice: item.unitPrice,
          quantity: item.quantity ?? 1,
          subtotal,
        });
      }
      await recalcTotal(quote.id);
    }

    const detail = await getQuoteDetail(quote.id);
    res.status(201).json(detail);
  }
);

router.get("/quotes/:id", async (req, res) => {
  const id = parseInt(req.params.id as string);
  const detail = await getQuoteDetail(id);
  if (!detail) { res.status(404).json({ error: "Cotización no encontrada" }); return; }
  res.json(detail);
});

router.put(
  "/quotes/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);

    const parsed = insertQuoteSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    await db.update(quotes).set({ ...parsed.data, updatedAt: new Date() }).where(eq(quotes.id, id));

    const detail = await getQuoteDetail(id);
    if (!detail) { res.status(404).json({ error: "Cotización no encontrada" }); return; }
    res.json(detail);
  }
);

router.post(
  "/quotes/:id/items",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const quoteId = parseInt(req.params.id as string);

    const parsed = insertQuoteItemSchema.omit({ quoteId: true, subtotal: true }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    const qty = parsed.data.quantity ?? 1;
    const subtotal = (parseFloat(String(parsed.data.unitPrice)) * qty).toFixed(2);

    const [item] = await db
      .insert(quoteItems)
      .values({ ...parsed.data, quoteId, quantity: qty, subtotal })
      .returning();

    await recalcTotal(quoteId);
    res.status(201).json(item);
  }
);

router.put(
  "/quotes/:id/items/:itemId",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const quoteId = parseInt(req.params.id as string);
    const itemId = parseInt(req.params.itemId as string);

    const existing = await db.select().from(quoteItems)
      .where(and(eq(quoteItems.id, itemId), eq(quoteItems.quoteId, quoteId)))
      .limit(1);
    if (!existing[0]) { res.status(404).json({ error: "Item no encontrado" }); return; }

    const parsed = insertQuoteItemSchema.omit({ quoteId: true, subtotal: true }).partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    const newPrice = parsed.data.unitPrice ?? existing[0].unitPrice;
    const newQty = parsed.data.quantity ?? existing[0].quantity;
    const subtotal = (parseFloat(String(newPrice)) * newQty).toFixed(2);

    const [item] = await db
      .update(quoteItems)
      .set({ ...parsed.data, quantity: newQty, unitPrice: newPrice, subtotal })
      .where(eq(quoteItems.id, itemId))
      .returning();

    await recalcTotal(quoteId);
    res.json(item);
  }
);

router.delete(
  "/quotes/:id/items/:itemId",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const quoteId = parseInt(req.params.id as string);
    const itemId = parseInt(req.params.itemId as string);

    const existing = await db.select({ id: quoteItems.id }).from(quoteItems)
      .where(and(eq(quoteItems.id, itemId), eq(quoteItems.quoteId, quoteId)))
      .limit(1);
    if (!existing[0]) { res.status(404).json({ error: "Item no encontrado" }); return; }

    await db.delete(quoteItems).where(and(eq(quoteItems.id, itemId), eq(quoteItems.quoteId, quoteId)));
    await recalcTotal(quoteId);
    res.json({ message: "Item eliminado" });
  }
);

export default router;
