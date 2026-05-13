import {
  pgTable,
  serial,
  text,
  varchar,
  numeric,
  integer,
  timestamp,
  pgEnum,
  boolean,
  primaryKey,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

// ─── Enums ────────────────────────────────────────────────────────────────────

export const employeeClassificationEnum = pgEnum("employee_classification", [
  "Recepcionista",
  "Supervisor",
  "Mecánico",
  "Chofer",
  "Administrador",
]);

export const quoteStatusEnum = pgEnum("quote_status", [
  "Borrador",
  "Aprobada",
  "Cancelada",
]);

export const workOrderStatusEnum = pgEnum("work_order_status", [
  "Abierta",
  "En Proceso",
  "Cerrada",
]);

// ─── Employee Classifications (catalog / lookup) ────────────────────────────────

export const employeeClassifications = pgTable("employee_classifications", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertEmployeeClassificationSchema = createInsertSchema(
  employeeClassifications
).omit({ id: true, createdAt: true });
export const selectEmployeeClassificationSchema = createSelectSchema(
  employeeClassifications
);
export type InsertEmployeeClassification = z.infer<
  typeof insertEmployeeClassificationSchema
>;
export type EmployeeClassification =
  typeof employeeClassifications.$inferSelect;

// ─── Employees ─────────────────────────────────────────────────────────────────

export const employees = pgTable("employees", {
  id: serial("id").primaryKey(),
  employeeNumber: varchar("employee_number", { length: 50 }).notNull().unique(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  classification: varchar("classification", { length: 100 }).notNull(),
  email: varchar("email", { length: 150 }),
  phone: varchar("phone", { length: 30 }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const selectEmployeeSchema = createSelectSchema(employees);
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employees.$inferSelect;

// ─── Customers ─────────────────────────────────────────────────────────────────

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  birthDate: timestamp("birth_date"),
  workPhone: varchar("work_phone", { length: 30 }),
  email: varchar("email", { length: 150 }),
  phone: varchar("phone", { length: 30 }),
  address: text("address"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  birthDate: z.union([z.string().datetime(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).nullable().optional(),
});
export const selectCustomerSchema = createSelectSchema(customers);
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

// ─── Vehicle Brands ────────────────────────────────────────────────────────────

export const vehicleBrands = pgTable("vehicle_brands", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVehicleBrandSchema = createInsertSchema(vehicleBrands).omit({
  id: true,
  createdAt: true,
});
export const selectVehicleBrandSchema = createSelectSchema(vehicleBrands);
export type InsertVehicleBrand = z.infer<typeof insertVehicleBrandSchema>;
export type VehicleBrand = typeof vehicleBrands.$inferSelect;

// ─── Vehicle Categories ────────────────────────────────────────────────────────

export const vehicleCategories = pgTable("vehicle_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVehicleCategorySchema = createInsertSchema(
  vehicleCategories
).omit({ id: true, createdAt: true });
export const selectVehicleCategorySchema =
  createSelectSchema(vehicleCategories);
export type InsertVehicleCategory = z.infer<typeof insertVehicleCategorySchema>;
export type VehicleCategory = typeof vehicleCategories.$inferSelect;

// ─── Vehicle Models ────────────────────────────────────────────────────────────

export const vehicleModels = pgTable("vehicle_models", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  brandId: integer("brand_id")
    .notNull()
    .references(() => vehicleBrands.id),
  categoryId: integer("category_id")
    .notNull()
    .references(() => vehicleCategories.id),
  year: integer("year"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVehicleModelSchema = createInsertSchema(vehicleModels).omit({
  id: true,
  createdAt: true,
});
export const selectVehicleModelSchema = createSelectSchema(vehicleModels);
export type InsertVehicleModel = z.infer<typeof insertVehicleModelSchema>;
export type VehicleModel = typeof vehicleModels.$inferSelect;

// ─── Services Master ───────────────────────────────────────────────────────────

export const servicesMaster = pgTable("services_master", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertServicesMasterSchema = createInsertSchema(
  servicesMaster
).omit({ id: true, createdAt: true, updatedAt: true });
export const selectServicesMasterSchema = createSelectSchema(servicesMaster);
export type InsertServicesMaster = z.infer<typeof insertServicesMasterSchema>;
export type ServicesMaster = typeof servicesMaster.$inferSelect;

// ─── Service Details (price by model + category) ───────────────────────────────

export const serviceDetails = pgTable("service_details", {
  id: serial("id").primaryKey(),
  serviceId: integer("service_id")
    .notNull()
    .references(() => servicesMaster.id),
  modelId: integer("model_id")
    .notNull()
    .references(() => vehicleModels.id),
  categoryId: integer("category_id")
    .notNull()
    .references(() => vehicleCategories.id),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  estimatedHours: numeric("estimated_hours", {
    precision: 5,
    scale: 2,
  }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertServiceDetailSchema = createInsertSchema(
  serviceDetails
).omit({ id: true, createdAt: true, updatedAt: true });
export const selectServiceDetailSchema = createSelectSchema(serviceDetails);
export type InsertServiceDetail = z.infer<typeof insertServiceDetailSchema>;
export type ServiceDetail = typeof serviceDetails.$inferSelect;

// ─── Quotes ────────────────────────────────────────────────────────────────────

export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  quoteNumber: varchar("quote_number", { length: 50 }).notNull().unique(),
  customerId: integer("customer_id")
    .notNull()
    .references(() => customers.id),
  vehicleModelId: integer("vehicle_model_id")
    .notNull()
    .references(() => vehicleModels.id),
  vehiclePlate: varchar("vehicle_plate", { length: 20 }),
  vehicleYear: integer("vehicle_year"),
  vehicleVin: varchar("vehicle_vin", { length: 50 }),
  notes: text("notes"),
  status: quoteStatusEnum("status").notNull().default("Borrador"),
  createdById: integer("created_by_id")
    .notNull()
    .references(() => employees.id),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertQuoteSchema = createInsertSchema(quotes).omit({
  id: true,
  quoteNumber: true,
  totalAmount: true,
  createdAt: true,
  updatedAt: true,
});
export const selectQuoteSchema = createSelectSchema(quotes);
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotes.$inferSelect;

// ─── Quote Items ───────────────────────────────────────────────────────────────

export const quoteItems = pgTable("quote_items", {
  id: serial("id").primaryKey(),
  quoteId: integer("quote_id")
    .notNull()
    .references(() => quotes.id, { onDelete: "cascade" }),
  serviceId: integer("service_id")
    .notNull()
    .references(() => servicesMaster.id),
  serviceDetailId: integer("service_detail_id").references(
    () => serviceDetails.id
  ),
  description: varchar("description", { length: 300 }).notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertQuoteItemSchema = createInsertSchema(quoteItems).omit({
  id: true,
  createdAt: true,
});
export const selectQuoteItemSchema = createSelectSchema(quoteItems);
export type InsertQuoteItem = z.infer<typeof insertQuoteItemSchema>;
export type QuoteItem = typeof quoteItems.$inferSelect;

// ─── Work Orders ───────────────────────────────────────────────────────────────

export const workOrders = pgTable("work_orders", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
  quoteId: integer("quote_id")
    .notNull()
    .references(() => quotes.id),
  customerId: integer("customer_id")
    .notNull()
    .references(() => customers.id),
  vehicleModelId: integer("vehicle_model_id")
    .notNull()
    .references(() => vehicleModels.id),
  vehiclePlate: varchar("vehicle_plate", { length: 20 }),
  vehicleYear: integer("vehicle_year"),
  vehicleVin: varchar("vehicle_vin", { length: 50 }),
  status: workOrderStatusEnum("status").notNull().default("Abierta"),
  notes: text("notes"),
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),
  createdById: integer("created_by_id")
    .notNull()
    .references(() => employees.id),
  closedById: integer("closed_by_id").references(() => employees.id),
  closedAt: timestamp("closed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertWorkOrderSchema = createInsertSchema(workOrders).omit({
  id: true,
  orderNumber: true,
  totalAmount: true,
  closedById: true,
  closedAt: true,
  createdAt: true,
  updatedAt: true,
});
export const selectWorkOrderSchema = createSelectSchema(workOrders);
export type InsertWorkOrder = z.infer<typeof insertWorkOrderSchema>;
export type WorkOrder = typeof workOrders.$inferSelect;

// ─── Work Order Items ──────────────────────────────────────────────────────────

export const workOrderItems = pgTable("work_order_items", {
  id: serial("id").primaryKey(),
  workOrderId: integer("work_order_id")
    .notNull()
    .references(() => workOrders.id, { onDelete: "cascade" }),
  serviceId: integer("service_id")
    .notNull()
    .references(() => servicesMaster.id),
  description: varchar("description", { length: 300 }).notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
  isCompleted: boolean("is_completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWorkOrderItemSchema = createInsertSchema(
  workOrderItems
).omit({
  id: true,
  isCompleted: true,
  completedAt: true,
  createdAt: true,
});
export const selectWorkOrderItemSchema = createSelectSchema(workOrderItems);
export type InsertWorkOrderItem = z.infer<typeof insertWorkOrderItemSchema>;
export type WorkOrderItem = typeof workOrderItems.$inferSelect;

// ─── Work Order Services Completed (completion audit log) ─────────────────────

export const workOrderServicesCompleted = pgTable(
  "work_order_services_completed",
  {
    id: serial("id").primaryKey(),
    workOrderItemId: integer("work_order_item_id")
      .notNull()
      .references(() => workOrderItems.id, { onDelete: "cascade" }),
    completedById: integer("completed_by_id")
      .notNull()
      .references(() => employees.id),
    completedAt: timestamp("completed_at").notNull().defaultNow(),
    notes: text("notes"),
  }
);

export const insertWorkOrderServiceCompletedSchema = createInsertSchema(
  workOrderServicesCompleted
).omit({ id: true, completedAt: true });
export type InsertWorkOrderServiceCompleted = z.infer<
  typeof insertWorkOrderServiceCompletedSchema
>;
export type WorkOrderServiceCompleted =
  typeof workOrderServicesCompleted.$inferSelect;

// ─── Work Order Item Mechanics ──────────────────────────────────────────────────

export const workOrderItemMechanics = pgTable(
  "work_order_item_mechanics",
  {
    workOrderItemId: integer("work_order_item_id")
      .notNull()
      .references(() => workOrderItems.id, { onDelete: "cascade" }),
    mechanicId: integer("mechanic_id")
      .notNull()
      .references(() => employees.id),
    assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.workOrderItemId, t.mechanicId] })]
);

export const insertWorkOrderItemMechanicSchema = createInsertSchema(
  workOrderItemMechanics
).omit({ assignedAt: true });
export type InsertWorkOrderItemMechanic = z.infer<
  typeof insertWorkOrderItemMechanicSchema
>;
export type WorkOrderItemMechanic =
  typeof workOrderItemMechanics.$inferSelect;
