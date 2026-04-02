import { Router, type IRouter } from "express";
import {
  db,
  vehicleBrands,
  vehicleCategories,
  vehicleModels,
  insertVehicleBrandSchema,
  insertVehicleCategorySchema,
  insertVehicleModelSchema,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requiresRole } from "../../middleware/auth";

const router: IRouter = Router();

// ─── Vehicle Brands ────────────────────────────────────────────────────────────

router.get("/vehicle-brands", async (_req, res) => {
  const result = await db.select().from(vehicleBrands).orderBy(vehicleBrands.name);
  res.json(result);
});

router.post(
  "/vehicle-brands",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const parsed = insertVehicleBrandSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }
    const [brand] = await db.insert(vehicleBrands).values(parsed.data).returning();
    res.status(201).json(brand);
  }
);

router.put(
  "/vehicle-brands/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    const parsed = insertVehicleBrandSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }
    const [brand] = await db.update(vehicleBrands).set(parsed.data).where(eq(vehicleBrands.id, id)).returning();
    if (!brand) { res.status(404).json({ error: "Marca no encontrada" }); return; }
    res.json(brand);
  }
);

router.delete(
  "/vehicle-brands/:id",
  requiresRole("Administrador"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    await db.update(vehicleBrands).set({ isActive: false }).where(eq(vehicleBrands.id, id));
    res.json({ message: "Marca desactivada" });
  }
);

// ─── Vehicle Categories ────────────────────────────────────────────────────────

router.get("/vehicle-categories", async (_req, res) => {
  const result = await db.select().from(vehicleCategories).orderBy(vehicleCategories.name);
  res.json(result);
});

router.post(
  "/vehicle-categories",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const parsed = insertVehicleCategorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }
    const [category] = await db.insert(vehicleCategories).values(parsed.data).returning();
    res.status(201).json(category);
  }
);

router.put(
  "/vehicle-categories/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    const parsed = insertVehicleCategorySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }
    const [category] = await db.update(vehicleCategories).set(parsed.data).where(eq(vehicleCategories.id, id)).returning();
    if (!category) { res.status(404).json({ error: "Categoría no encontrada" }); return; }
    res.json(category);
  }
);

router.delete(
  "/vehicle-categories/:id",
  requiresRole("Administrador"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    await db.update(vehicleCategories).set({ isActive: false }).where(eq(vehicleCategories.id, id));
    res.json({ message: "Categoría desactivada" });
  }
);

// ─── Vehicle Models ────────────────────────────────────────────────────────────

router.get("/vehicle-models", async (req, res) => {
  const { brandId, categoryId } = req.query;

  const rows = await db
    .select({
      id: vehicleModels.id,
      name: vehicleModels.name,
      brandId: vehicleModels.brandId,
      categoryId: vehicleModels.categoryId,
      year: vehicleModels.year,
      isActive: vehicleModels.isActive,
      createdAt: vehicleModels.createdAt,
      brandName: vehicleBrands.name,
      categoryName: vehicleCategories.name,
    })
    .from(vehicleModels)
    .leftJoin(vehicleBrands, eq(vehicleModels.brandId, vehicleBrands.id))
    .leftJoin(vehicleCategories, eq(vehicleModels.categoryId, vehicleCategories.id))
    .where(
      and(
        brandId ? eq(vehicleModels.brandId, parseInt(String(brandId))) : undefined,
        categoryId ? eq(vehicleModels.categoryId, parseInt(String(categoryId))) : undefined
      )
    )
    .orderBy(vehicleModels.name);

  res.json(rows);
});

router.post(
  "/vehicle-models",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const parsed = insertVehicleModelSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    const [model] = await db.insert(vehicleModels).values(parsed.data).returning();

    const [full] = await db
      .select({
        id: vehicleModels.id,
        name: vehicleModels.name,
        brandId: vehicleModels.brandId,
        categoryId: vehicleModels.categoryId,
        year: vehicleModels.year,
        isActive: vehicleModels.isActive,
        createdAt: vehicleModels.createdAt,
        brandName: vehicleBrands.name,
        categoryName: vehicleCategories.name,
      })
      .from(vehicleModels)
      .leftJoin(vehicleBrands, eq(vehicleModels.brandId, vehicleBrands.id))
      .leftJoin(vehicleCategories, eq(vehicleModels.categoryId, vehicleCategories.id))
      .where(eq(vehicleModels.id, model.id));

    res.status(201).json(full);
  }
);

router.put(
  "/vehicle-models/:id",
  requiresRole("Administrador", "Supervisor", "Recepcionista"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    const parsed = insertVehicleModelSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Datos inválidos", details: parsed.error.flatten() });
      return;
    }

    await db.update(vehicleModels).set(parsed.data).where(eq(vehicleModels.id, id));

    const [full] = await db
      .select({
        id: vehicleModels.id,
        name: vehicleModels.name,
        brandId: vehicleModels.brandId,
        categoryId: vehicleModels.categoryId,
        year: vehicleModels.year,
        isActive: vehicleModels.isActive,
        createdAt: vehicleModels.createdAt,
        brandName: vehicleBrands.name,
        categoryName: vehicleCategories.name,
      })
      .from(vehicleModels)
      .leftJoin(vehicleBrands, eq(vehicleModels.brandId, vehicleBrands.id))
      .leftJoin(vehicleCategories, eq(vehicleModels.categoryId, vehicleCategories.id))
      .where(eq(vehicleModels.id, id));

    if (!full) { res.status(404).json({ error: "Modelo no encontrado" }); return; }
    res.json(full);
  }
);

router.delete(
  "/vehicle-models/:id",
  requiresRole("Administrador"),
  async (req, res) => {
    const id = parseInt(req.params.id as string);
    await db.update(vehicleModels).set({ isActive: false }).where(eq(vehicleModels.id, id));
    res.json({ message: "Modelo desactivado" });
  }
);

export default router;
