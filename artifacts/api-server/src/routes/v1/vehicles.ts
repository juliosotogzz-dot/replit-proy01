import { Router, type IRouter } from "express";
import { db, vehicleBrands, vehicleCategories, vehicleModels } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

// ─── Vehicle Brands ────────────────────────────────────────────────────────────

router.get("/vehicle-brands", async (_req, res) => {
  const result = await db.select().from(vehicleBrands).orderBy(vehicleBrands.name);
  res.json(result);
});

router.post("/vehicle-brands", async (req, res) => {
  const { name, isActive } = req.body;
  if (!name) { res.status(400).json({ error: "Nombre es requerido" }); return; }

  const [brand] = await db.insert(vehicleBrands).values({ name, isActive: isActive ?? true }).returning();
  res.status(201).json(brand);
});

router.put("/vehicle-brands/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, isActive } = req.body;

  const [brand] = await db.update(vehicleBrands).set({ name, isActive }).where(eq(vehicleBrands.id, id)).returning();
  if (!brand) { res.status(404).json({ error: "Marca no encontrada" }); return; }
  res.json(brand);
});

router.delete("/vehicle-brands/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(vehicleBrands).set({ isActive: false }).where(eq(vehicleBrands.id, id));
  res.json({ message: "Marca desactivada" });
});

// ─── Vehicle Categories ────────────────────────────────────────────────────────

router.get("/vehicle-categories", async (_req, res) => {
  const result = await db.select().from(vehicleCategories).orderBy(vehicleCategories.name);
  res.json(result);
});

router.post("/vehicle-categories", async (req, res) => {
  const { name, description, isActive } = req.body;
  if (!name) { res.status(400).json({ error: "Nombre es requerido" }); return; }

  const [category] = await db.insert(vehicleCategories).values({ name, description, isActive: isActive ?? true }).returning();
  res.status(201).json(category);
});

router.put("/vehicle-categories/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, description, isActive } = req.body;

  const [category] = await db.update(vehicleCategories).set({ name, description, isActive }).where(eq(vehicleCategories.id, id)).returning();
  if (!category) { res.status(404).json({ error: "Categoría no encontrada" }); return; }
  res.json(category);
});

router.delete("/vehicle-categories/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(vehicleCategories).set({ isActive: false }).where(eq(vehicleCategories.id, id));
  res.json({ message: "Categoría desactivada" });
});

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
        brandId ? eq(vehicleModels.brandId, parseInt(brandId as string)) : undefined,
        categoryId ? eq(vehicleModels.categoryId, parseInt(categoryId as string)) : undefined
      )
    )
    .orderBy(vehicleModels.name);

  res.json(rows);
});

router.post("/vehicle-models", async (req, res) => {
  const { name, brandId, categoryId, year, isActive } = req.body;
  if (!name || !brandId || !categoryId) {
    res.status(400).json({ error: "Nombre, marca y categoría son requeridos" });
    return;
  }

  const [model] = await db.insert(vehicleModels).values({ name, brandId, categoryId, year, isActive: isActive ?? true }).returning();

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
});

router.put("/vehicle-models/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, brandId, categoryId, year, isActive } = req.body;

  await db.update(vehicleModels).set({ name, brandId, categoryId, year, isActive }).where(eq(vehicleModels.id, id));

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
});

router.delete("/vehicle-models/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(vehicleModels).set({ isActive: false }).where(eq(vehicleModels.id, id));
  res.json({ message: "Modelo desactivado" });
});

export default router;
