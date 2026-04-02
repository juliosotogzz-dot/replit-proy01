import { Router, type IRouter } from "express";
import { db, customers } from "@workspace/db";
import { eq, and, or, ilike } from "drizzle-orm";

const router: IRouter = Router();

router.get("/customers", async (req, res) => {
  const { isActive, search } = req.query;

  let query = db.select().from(customers).$dynamic();

  const conditions = [];
  if (isActive !== undefined) {
    conditions.push(eq(customers.isActive, isActive === "true"));
  }
  if (search) {
    const s = `%${search}%`;
    conditions.push(
      or(
        ilike(customers.firstName, s),
        ilike(customers.lastName, s),
        ilike(customers.email, s),
        ilike(customers.phone, s)
      )
    );
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  const result = await query.orderBy(customers.firstName);
  res.json(result);
});

router.post("/customers", async (req, res) => {
  const { firstName, lastName, email, phone, address, isActive } = req.body;

  if (!firstName || !lastName) {
    res.status(400).json({ error: "Nombre y apellido son requeridos" });
    return;
  }

  const [customer] = await db
    .insert(customers)
    .values({ firstName, lastName, email, phone, address, isActive: isActive ?? true })
    .returning();

  res.status(201).json(customer);
});

router.get("/customers/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, id))
    .limit(1);

  if (!customer) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }
  res.json(customer);
});

router.put("/customers/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { firstName, lastName, email, phone, address, isActive } = req.body;

  const [customer] = await db
    .update(customers)
    .set({ firstName, lastName, email, phone, address, isActive, updatedAt: new Date() })
    .where(eq(customers.id, id))
    .returning();

  if (!customer) {
    res.status(404).json({ error: "Cliente no encontrado" });
    return;
  }
  res.json(customer);
});

router.delete("/customers/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(customers).set({ isActive: false, updatedAt: new Date() }).where(eq(customers.id, id));
  res.json({ message: "Cliente desactivado" });
});

export default router;
