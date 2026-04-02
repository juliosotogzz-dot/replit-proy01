import { Router, type IRouter } from "express";
import {
  db,
  servicesMaster,
  serviceDetails,
  vehicleModels,
  vehicleCategories,
  vehicleBrands,
  insertServicesMasterSchema,
  insertServiceDetailSchema,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requiresRole } from "../../middleware/auth";

const router: IRouter = Router();

// ─── Services Master ──────────────────────────────────────────────────────────

router.get("/services", async (_req, res) => {
  const result = await db.select().from(servicesMaster).orderBy(servicesMaster.name);
  res.json(result);
});

router.post(
  "/services",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const parsed = insertServicesMasterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }
    const [service] = await db.insert(servicesMaster).values(parsed.data).returning();
    res.status(201).json(service);
  }
);

router.put(
  "/services/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    const parsed = insertServicesMasterSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }
    const [service] = await db
      .update(servicesMaster)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(servicesMaster.id, id))
      .returning();
    if (!service) { res.status(404).json({ error: "Servicio no encontrado" }); return; }
    res.json(service);
  }
);

router.delete(
  "/services/:id",
  requiresRole("Administrador"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    await db.update(servicesMaster).set({ isActive: false, updatedAt: new Date() }).where(eq(servicesMaster.id, id));
    res.json({ message: "Servicio desactivado" });
  }
);

// ─── Service Details ──────────────────────────────────────────────────────────

async function getFullServiceDetail(id: number) {
  const [full] = await db
    .select({
      id: serviceDetails.id,
      serviceId: serviceDetails.serviceId,
      modelId: serviceDetails.modelId,
      categoryId: serviceDetails.categoryId,
      basePrice: serviceDetails.basePrice,
      estimatedHours: serviceDetails.estimatedHours,
      isActive: serviceDetails.isActive,
      createdAt: serviceDetails.createdAt,
      updatedAt: serviceDetails.updatedAt,
      serviceName: servicesMaster.name,
      serviceCode: servicesMaster.code,
      modelName: vehicleModels.name,
      categoryName: vehicleCategories.name,
      brandName: vehicleBrands.name,
    })
    .from(serviceDetails)
    .leftJoin(servicesMaster, eq(serviceDetails.serviceId, servicesMaster.id))
    .leftJoin(vehicleModels, eq(serviceDetails.modelId, vehicleModels.id))
    .leftJoin(vehicleCategories, eq(serviceDetails.categoryId, vehicleCategories.id))
    .leftJoin(vehicleBrands, eq(vehicleModels.brandId, vehicleBrands.id))
    .where(eq(serviceDetails.id, id));
  return full;
}

router.get("/service-details", async (req, res) => {
  const { serviceId, modelId, categoryId } = req.query;

  const rows = await db
    .select({
      id: serviceDetails.id,
      serviceId: serviceDetails.serviceId,
      modelId: serviceDetails.modelId,
      categoryId: serviceDetails.categoryId,
      basePrice: serviceDetails.basePrice,
      estimatedHours: serviceDetails.estimatedHours,
      isActive: serviceDetails.isActive,
      createdAt: serviceDetails.createdAt,
      updatedAt: serviceDetails.updatedAt,
      serviceName: servicesMaster.name,
      serviceCode: servicesMaster.code,
      modelName: vehicleModels.name,
      categoryName: vehicleCategories.name,
      brandName: vehicleBrands.name,
    })
    .from(serviceDetails)
    .leftJoin(servicesMaster, eq(serviceDetails.serviceId, servicesMaster.id))
    .leftJoin(vehicleModels, eq(serviceDetails.modelId, vehicleModels.id))
    .leftJoin(vehicleCategories, eq(serviceDetails.categoryId, vehicleCategories.id))
    .leftJoin(vehicleBrands, eq(vehicleModels.brandId, vehicleBrands.id))
    .where(
      and(
        serviceId ? eq(serviceDetails.serviceId, parseInt(String(serviceId))) : undefined,
        modelId ? eq(serviceDetails.modelId, parseInt(String(modelId))) : undefined,
        categoryId ? eq(serviceDetails.categoryId, parseInt(String(categoryId))) : undefined
      )
    )
    .orderBy(servicesMaster.name);

  res.json(rows);
});

router.post(
  "/service-details",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const parsed = insertServiceDetailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    const [sd] = await db.insert(serviceDetails).values(parsed.data).returning();
    const full = await getFullServiceDetail(sd.id);
    res.status(201).json(full);
  }
);

router.put(
  "/service-details/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    const parsed = insertServiceDetailSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    await db.update(serviceDetails).set({ ...parsed.data, updatedAt: new Date() }).where(eq(serviceDetails.id, id));

    const full = await getFullServiceDetail(id);
    if (!full) { res.status(404).json({ error: "Detalle no encontrado" }); return; }
    res.json(full);
  }
);

router.delete(
  "/service-details/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    await db.update(serviceDetails).set({ isActive: false, updatedAt: new Date() }).where(eq(serviceDetails.id, id));
    res.json({ message: "Detalle desactivado" });
  }
);

export default router;
