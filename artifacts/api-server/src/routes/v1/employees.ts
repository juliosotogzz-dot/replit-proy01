import { Router, type IRouter } from "express";
import { db, employees } from "@workspace/db";
import { eq, and } from "drizzle-orm";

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

router.post("/employees", async (req, res) => {
  const {
    employeeNumber,
    firstName,
    lastName,
    classification,
    email,
    phone,
    isActive,
  } = req.body;

  if (!employeeNumber || !firstName || !lastName || !classification) {
    res.status(400).json({ error: "Campos requeridos faltantes" });
    return;
  }

  const [employee] = await db
    .insert(employees)
    .values({
      employeeNumber,
      firstName,
      lastName,
      classification,
      email: email ?? null,
      phone: phone ?? null,
      isActive: isActive ?? true,
    })
    .returning();

  res.status(201).json(employee);
});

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

router.put("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { firstName, lastName, classification, email, phone, isActive } =
    req.body;

  const [employee] = await db
    .update(employees)
    .set({
      firstName,
      lastName,
      classification,
      email: email ?? null,
      phone: phone ?? null,
      isActive,
      updatedAt: new Date(),
    })
    .where(eq(employees.id, id))
    .returning();

  if (!employee) {
    res.status(404).json({ error: "Empleado no encontrado" });
    return;
  }

  res.json(employee);
});

router.delete("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id);

  await db
    .update(employees)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(employees.id, id));

  res.json({ message: "Empleado desactivado" });
});

export default router;
