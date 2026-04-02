import { Router, type IRouter } from "express";
import { db, employees, insertEmployeeSchema, employeeClassifications } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requiresRole } from "../../middleware/auth";

const router: IRouter = Router();

router.get("/employees", async (req, res) => {
  const { classification, isActive } = req.query;

  let query = db.select().from(employees).$dynamic();

  const conditions = [];
  if (classification) {
    conditions.push(eq(employees.classification, classification as string));
  }
  if (isActive !== undefined) {
    conditions.push(eq(employees.isActive, isActive === "true"));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  const result = await query.orderBy(employees.firstName);
  res.json(result);
});

router.post(
  "/employees",
  requiresRole("Administrador", "Supervisor"),
  async (req, res) => {
    const parsed = insertEmployeeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    const [employee] = await db.insert(employees).values(parsed.data).returning();
    res.status(201).json(employee);
  }
);

router.get("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [employee] = await db
    .select()
    .from(employees)
    .where(eq(employees.id, id))
    .limit(1);

  if (!employee) {
    res.status(404).json({ error: "Empleado no encontrado" });
    return;
  }

  res.json(employee);
});

router.put(
  "/employees/:id",
  requiresRole("Administrador", "Supervisor"),
  async (req, res) => {
    const id = parseInt(req.params.id);
    const parsed = insertEmployeeSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    const [employee] = await db
      .update(employees)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(employees.id, id))
      .returning();

    if (!employee) {
      res.status(404).json({ error: "Empleado no encontrado" });
      return;
    }

    res.json(employee);
  }
);

router.delete(
  "/employees/:id",
  requiresRole("Administrador"),
  async (req, res) => {
    const id = parseInt(req.params.id);

    await db
      .update(employees)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(employees.id, id));

    res.json({ message: "Empleado desactivado" });
  }
);

router.get("/employee-classifications", async (_req, res) => {
  const rows = await db.select().from(employeeClassifications).orderBy(employeeClassifications.name);
  res.json(rows);
});

export default router;
