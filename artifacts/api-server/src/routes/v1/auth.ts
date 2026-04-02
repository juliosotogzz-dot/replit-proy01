import { Router, type IRouter } from "express";
import { db, employees } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.post("/auth/login", async (req, res) => {
  const { employeeNumber } = req.body as { employeeNumber?: string };

  if (!employeeNumber) {
    res.status(400).json({ error: "employeeNumber is required" });
    return;
  }

  const [employee] = await db
    .select()
    .from(employees)
    .where(eq(employees.employeeNumber, employeeNumber.trim()))
    .limit(1);

  if (!employee || !employee.isActive) {
    res.status(401).json({ error: "Credenciales inválidas" });
    return;
  }

  req.session.employeeId = employee.id;
  req.session.classification = employee.classification;

  res.json({
    id: employee.id,
    employeeNumber: employee.employeeNumber,
    firstName: employee.firstName,
    lastName: employee.lastName,
    classification: employee.classification,
  });
});

router.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Sesión cerrada" });
  });
});

router.get("/auth/me", async (req, res) => {
  if (!req.session.employeeId) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  const [employee] = await db
    .select()
    .from(employees)
    .where(eq(employees.id, req.session.employeeId))
    .limit(1);

  if (!employee) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  res.json({
    id: employee.id,
    employeeNumber: employee.employeeNumber,
    firstName: employee.firstName,
    lastName: employee.lastName,
    classification: employee.classification,
  });
});

export default router;
