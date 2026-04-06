# Workspace

## Overview

pnpm workspace monorepo using TypeScript. AutoDinamic — automotive workshop management web app in Spanish.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Application: AutoDinamic

Automotive workshop management system for auto shop staff (receptionists, supervisors, mechanics, administrators). All UI in Spanish. Orange/black/white brand palette.

### Artifacts
- **`artifacts/api-server`** — Express API server, port 8080, serves `/api` routes
- **`artifacts/autodinamic`** — React+Vite frontend, port 25069, serves `/` routes
- **`artifacts/mockup-sandbox`** — Design mockup preview server

### Auth
- Session-based auth using express-session + connect-pg-simple (pg `session` table)
- Login by employee number only (no password)
- Session secret: `SESSION_SECRET` env var (fallback: hardcoded dev string)

### Database Schema (lib/db/src/schema/index.ts)
- **employees** — staff with classification as varchar(100), driven by employee_classifications catalog (open-ended, no fixed enum)
- **customers** — customer records
- **vehicle_brands / vehicle_categories / vehicle_models** — vehicle catalog
- **services_master** — service types catalog
- **service_details** — pricing by model+category
- **quotes / quote_items** — service quotes (statuses: Borrador, Aprobada, Cancelada)
- **work_orders / work_order_items** — work order lifecycle (statuses: Abierta, En Proceso, Cerrada)
- **work_order_item_mechanics** — mechanic assignment to work order items
- **session** — connect-pg-simple session store (manually created, NOT via createTableIfMissing)

### Frontend Pages (artifacts/autodinamic/src/pages/)
- `/login` — branded login page (employee number only)
- `/dashboard` — metrics overview using useGetDashboardSummary
- `/cotizaciones` — quotes list + "Nueva Cotización" button (create dialog with customer/vehicle selection)
- `/cotizaciones/:id` — quote detail; Borrador status shows "Agregar Servicio" button and "Crear Orden de Trabajo" button
- `/ordenes` — work orders list + "Nueva Orden" button (create from Borrador quote)
- `/ordenes/:id` — work order detail with Asignar/Completar per-item actions, close order (requires all items complete)
- `/catalogo/empleados` — full CRUD (create/edit/deactivate) with dialog forms
- `/catalogo/clientes` — full CRUD (create/edit/deactivate) with dialog forms
- `/catalogo/vehiculos` — tabbed CRUD for brands/categories/models
- `/catalogo/servicios` — tabbed CRUD for service master + pricing details by model

### API Security (artifacts/api-server/src/middleware/auth.ts)
- `requiresAuth` applied globally to all routes except /api/auth/* and /api/healthz
- `requiresRole(...roles)` applied per endpoint:
  - Reads: no additional role guard (any authenticated user)
  - Catalog mutations: Administrador, Supervisor
  - Catalog deletes: Administrador only
  - Quote/Order creates: Administrador, Supervisor, Recepcionista
  - Mechanic assignment: Administrador, Supervisor, Recepcionista
  - Close order: Administrador, Supervisor only
  - Complete service item: Administrador, Supervisor, Mecánico

### Business Rules
- Work order can ONLY be closed if ALL work_order_items.isCompleted = true
- Creating a work order from a quote automatically sets quote status to "Aprobada"
- Work order status transitions: Abierta → En Proceso (on first mechanic assign) → Cerrada

### Vite Proxy
The Vite dev server proxies `/api/*` requests to `http://localhost:8080`.

### Sample Data
Seeded: 5 employees (EMP001–EMP005), 3 customers, 5 vehicle brands, 3 categories, 6 models, 5 services, 9 service details, 3 quotes, 1 work order (OT-2026-001).

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
