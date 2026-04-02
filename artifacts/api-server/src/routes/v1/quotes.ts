import { Router, type IRouter } from "express";
import {
  db,
  quotes,
  quoteItems,
  customers,
  vehicleModels,
  employees,
  servicesMaster,
} from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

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
    .select()
    .from(quoteItems)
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

  const conditions = [];
  if (status) conditions.push(eq(quotes.status, status as string));
  if (customerId) conditions.push(eq(quotes.customerId, parseInt(customerId as string)));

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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(sql`${quotes.createdAt} desc`);

  res.json(rows);
});

router.post("/quotes", async (req, res) => {
  const { customerId, vehicleModelId, vehiclePlate, vehicleYear, vehicleVin, notes, createdById, items } = req.body;

  if (!customerId || !vehicleModelId || !createdById) {
    res.status(400).json({ error: "Cliente, modelo y empleado son requeridos" });
    return;
  }

  const [quote] = await db
    .insert(quotes)
    .values({
      quoteNumber: generateQuoteNumber(),
      customerId,
      vehicleModelId,
      vehiclePlate,
      vehicleYear,
      vehicleVin,
      notes,
      createdById,
      status: "Borrador",
      totalAmount: "0",
    })
    .returning();

  if (items && Array.isArray(items) && items.length > 0) {
    for (const item of items) {
      const subtotal = (parseFloat(item.unitPrice) * (item.quantity ?? 1)).toFixed(2);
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
});

router.get("/quotes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const detail = await getQuoteDetail(id);
  if (!detail) { res.status(404).json({ error: "Cotización no encontrada" }); return; }
  res.json(detail);
});

router.put("/quotes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { customerId, vehicleModelId, vehiclePlate, vehicleYear, vehicleVin, notes, status } = req.body;

  await db.update(quotes).set({ customerId, vehicleModelId, vehiclePlate, vehicleYear, vehicleVin, notes, status, updatedAt: new Date() }).where(eq(quotes.id, id));

  const detail = await getQuoteDetail(id);
  if (!detail) { res.status(404).json({ error: "Cotización no encontrada" }); return; }
  res.json(detail);
});

router.post("/quotes/:id/items", async (req, res) => {
  const quoteId = parseInt(req.params.id);
  const { serviceId, serviceDetailId, description, unitPrice, quantity } = req.body;

  const qty = quantity ?? 1;
  const subtotal = (parseFloat(unitPrice) * qty).toFixed(2);

  const [item] = await db
    .insert(quoteItems)
    .values({ quoteId, serviceId, serviceDetailId: serviceDetailId ?? null, description, unitPrice, quantity: qty, subtotal })
    .returning();

  await recalcTotal(quoteId);
  res.status(201).json(item);
});

router.put("/quotes/:id/items/:itemId", async (req, res) => {
  const quoteId = parseInt(req.params.id);
  const itemId = parseInt(req.params.itemId);
  const { description, unitPrice, quantity } = req.body;

  const existing = await db.select().from(quoteItems).where(eq(quoteItems.id, itemId)).limit(1);
  if (!existing[0]) { res.status(404).json({ error: "Item no encontrado" }); return; }

  const newPrice = unitPrice ?? existing[0].unitPrice;
  const newQty = quantity ?? existing[0].quantity;
  const subtotal = (parseFloat(newPrice) * newQty).toFixed(2);

  const [item] = await db
    .update(quoteItems)
    .set({ description, unitPrice: newPrice, quantity: newQty, subtotal })
    .where(eq(quoteItems.id, itemId))
    .returning();

  await recalcTotal(quoteId);
  res.json(item);
});

router.delete("/quotes/:id/items/:itemId", async (req, res) => {
  const quoteId = parseInt(req.params.id);
  const itemId = parseInt(req.params.itemId);

  await db.delete(quoteItems).where(eq(quoteItems.id, itemId));
  await recalcTotal(quoteId);
  res.json({ message: "Item eliminado" });
});

export default router;
