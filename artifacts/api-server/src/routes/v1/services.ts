import { Router, type IRouter } from "express";
import { db, servicesMaster, serviceDetails, vehicleModels, vehicleCategories, vehicleBrands } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

// ─── Services Master ──────────────────────────────────────────────────────────

router.get("/services", async (_req, res) => {
  const result = await db.select().from(servicesMaster).orderBy(servicesMaster.name);
  res.json(result);
});

router.post("/services", async (req, res) => {
  const { code, name, description, isActive } = req.body;
  if (!code || !name) { res.status(400).json({ error: "Código y nombre son requeridos" }); return; }

  const [service] = await db.insert(servicesMaster).values({ code, name, description, isActive: isActive ?? true }).returning();
  res.status(201).json(service);
});

router.put("/services/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { code, name, description, isActive } = req.body;

  const [service] = await db.update(servicesMaster).set({ code, name, description, isActive, updatedAt: new Date() }).where(eq(servicesMaster.id, id)).returning();
  if (!service) { res.status(404).json({ error: "Servicio no encontrado" }); return; }
  res.json(service);
});

router.delete("/services/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(servicesMaster).set({ isActive: false, updatedAt: new Date() }).where(eq(servicesMaster.id, id));
  res.json({ message: "Servicio desactivado" });
});

// ─── Service Details ──────────────────────────────────────────────────────────

router.get("/service-details", async (req, res) => {
  const { serviceId, modelId, categoryId } = req.query;

  const conditions = [];
  if (serviceId) conditions.push(eq(serviceDetails.serviceId, parseInt(serviceId as string)));
  if (modelId) conditions.push(eq(serviceDetails.modelId, parseInt(modelId as string)));
  if (categoryId) conditions.push(eq(serviceDetails.categoryId, parseInt(categoryId as string)));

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
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(servicesMaster.name);

  res.json(rows);
});

router.post("/service-details", async (req, res) => {
  const { serviceId, modelId, categoryId, basePrice, estimatedHours, isActive } = req.body;
  if (!serviceId || !modelId || !categoryId || !basePrice) {
    res.status(400).json({ error: "Servicio, modelo, categoría y precio son requeridos" });
    return;
  }

  const [sd] = await db.insert(serviceDetails).values({
    serviceId, modelId, categoryId, basePrice, estimatedHours, isActive: isActive ?? true,
  }).returning();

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
    .where(eq(serviceDetails.id, sd.id));

  res.status(201).json(full);
});

router.put("/service-details/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { serviceId, modelId, categoryId, basePrice, estimatedHours, isActive } = req.body;

  await db.update(serviceDetails).set({ serviceId, modelId, categoryId, basePrice, estimatedHours, isActive, updatedAt: new Date() }).where(eq(serviceDetails.id, id));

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

  if (!full) { res.status(404).json({ error: "Detalle no encontrado" }); return; }
  res.json(full);
});

router.delete("/service-details/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(serviceDetails).set({ isActive: false, updatedAt: new Date() }).where(eq(serviceDetails.id, id));
  res.json({ message: "Detalle desactivado" });
});

export default router;
