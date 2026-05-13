import { Router, type IRouter } from "express";
import { db, customers, insertCustomerSchema } from "@workspace/db";
import { eq, and, or, ilike } from "drizzle-orm";
import { requiresRole } from "../../middleware/auth";

const router: IRouter = Router();

router.get("/customers", async (req, res) => {
  const { isActive, search } = req.query;

  const s = search ? `%${search}%` : null;

  const result = await db
    .select()
    .from(customers)
    .where(
      and(
        isActive !== undefined ? eq(customers.isActive, isActive === "true") : undefined,
        s
          ? or(
              ilike(customers.firstName, s),
              ilike(customers.lastName, s),
              ilike(customers.email, s),
              ilike(customers.phone, s),
              ilike(customers.workPhone, s)
            )
          : undefined
      )
    )
    .orderBy(customers.firstName);
  res.json(result);
});

router.post(
  "/customers",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const parsed = insertCustomerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    const [customer] = await db.insert(customers).values(parsed.data).returning();
    res.status(201).json(customer);
  }
);

router.get("/customers/:id", async (req, res) => {
  const id = parseInt(req.params.id as string);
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

router.put(
  "/customers/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    const parsed = insertCustomerSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.issues });
      return;
    }

    const birthDate = parsed.data.birthDate ? new Date(parsed.data.birthDate) : undefined;
    if (birthDate && Number.isNaN(birthDate.getTime())) {
      res.status(400).json({
        error: "Datos inválidos",
        details: [{ path: ["birthDate"], message: "Fecha de cumpleaños inválida" }],
      });
      return;
    }

    const [customer] = await db
      .update(customers)
      .set({ ...parsed.data, birthDate, updatedAt: new Date() })
      .where(eq(customers.id, id))
      .returning();

    if (!customer) {
      res.status(404).json({ error: "Cliente no encontrado" });
      return;
    }
    res.json(customer);
  }
);

router.delete(
  "/customers/:id",
  requiresRole("Administrador", "Supervisor"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    await db.update(customers).set({ isActive: false, updatedAt: new Date() }).where(eq(customers.id, id));
    res.json({ message: "Cliente desactivado" });
  }
);

export default router;
