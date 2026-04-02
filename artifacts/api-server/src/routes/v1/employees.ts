import { Router, type IRouter } from "express";
import { db, employees, insertEmployeeSchema, employeeClassifications } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requiresRole } from "../../middleware/auth";

const router: IRouter = Router();

router.get("/employees", async (req, res) => {
  const { classification, isActive } = req.query;

  const result = await db
    .select()
    .from(employees)
    .where(
      and(
        classification ? eq(employees.classification, String(classification) as "Recepcionista" | "Supervisor" | "Mecánico" | "Administrador") : undefined,
        isActive !== undefined ? eq(employees.isActive, isActive === "true") : undefined
      )
    )
    .orderBy(employees.firstName);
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
  const id = parseInt(req.params.id as string);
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
    const id = parseInt(req.params.id as string);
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
    const id = parseInt(req.params.id as string);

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
