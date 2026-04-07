import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.join(__dirname, 'diagrama-bd-autodinamic.pdf');

const ORANGE = '#f97316';
const BLACK = '#1a1a1a';
const GRAY = '#666666';
const LIGHT_GRAY = '#f5f5f5';
const BORDER_GRAY = '#e0e0e0';
const WHITE = '#ffffff';

const doc = new PDFDocument({
  size: 'A3',
  layout: 'landscape',
  margins: { top: 36, bottom: 36, left: 36, right: 36 },
  info: {
    Title: 'Diagrama de Base de Datos — AutoDinamic',
    Author: 'AutoDinamic',
    Subject: 'Esquema de base de datos PostgreSQL',
  }
});

const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

// ─── Page dimensions ────────────────────────────────────────────────────────
const W = doc.page.width;
const H = doc.page.height;
const ML = 36;
const MT = 36;

// ─── Header ─────────────────────────────────────────────────────────────────
doc.rect(0, 0, W, 72).fill('#1a1a1a');

// Orange accent badge
doc.roundedRect(ML, 14, 44, 44, 6).fill(ORANGE);
doc.font('Helvetica-Bold').fontSize(20).fillColor(WHITE).text('AD', ML + 7, 26);

// Title
doc.font('Helvetica-Bold').fontSize(18).fillColor(WHITE).text('AutoDinamic', ML + 54, 16);
doc.font('Helvetica').fontSize(10).fillColor('#aaaaaa').text('Diagrama de Base de Datos — Sistema de Gestión de Taller Automotriz', ML + 54, 38);

// Date on right
const fecha = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
doc.font('Helvetica').fontSize(9).fillColor('#888888').text(fecha, W - 200, 22, { width: 164, align: 'right' });
doc.font('Helvetica').fontSize(9).fillColor('#888888').text('14 tablas  •  PostgreSQL', W - 200, 36, { width: 164, align: 'right' });

// ─── Table definitions ───────────────────────────────────────────────────────
const tables = [
  {
    name: 'employee_classifications',
    label: 'Clasificaciones de Empleados',
    color: '#7c3aed',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'name', type: 'varchar(100)', uk: true },
      { name: 'description', type: 'text' },
      { name: 'created_at', type: 'timestamp' },
    ]
  },
  {
    name: 'employees',
    label: 'Empleados',
    color: '#0369a1',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'employee_number', type: 'varchar(50)', uk: true },
      { name: 'first_name', type: 'varchar(100)' },
      { name: 'last_name', type: 'varchar(100)' },
      { name: 'classification', type: 'varchar(100)' },
      { name: 'email', type: 'varchar(150)' },
      { name: 'phone', type: 'varchar(30)' },
      { name: 'is_active', type: 'boolean' },
      { name: 'created_at', type: 'timestamp' },
      { name: 'updated_at', type: 'timestamp' },
    ]
  },
  {
    name: 'customers',
    label: 'Clientes',
    color: '#0369a1',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'first_name', type: 'varchar(100)' },
      { name: 'last_name', type: 'varchar(100)' },
      { name: 'email', type: 'varchar(150)' },
      { name: 'phone', type: 'varchar(30)' },
      { name: 'address', type: 'text' },
      { name: 'is_active', type: 'boolean' },
      { name: 'created_at', type: 'timestamp' },
      { name: 'updated_at', type: 'timestamp' },
    ]
  },
  {
    name: 'vehicle_brands',
    label: 'Marcas de Vehículos',
    color: '#15803d',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'name', type: 'varchar(100)', uk: true },
      { name: 'is_active', type: 'boolean' },
      { name: 'created_at', type: 'timestamp' },
    ]
  },
  {
    name: 'vehicle_categories',
    label: 'Categorías de Vehículos',
    color: '#15803d',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'name', type: 'varchar(100)', uk: true },
      { name: 'description', type: 'text' },
      { name: 'is_active', type: 'boolean' },
      { name: 'created_at', type: 'timestamp' },
    ]
  },
  {
    name: 'vehicle_models',
    label: 'Modelos de Vehículos',
    color: '#15803d',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'name', type: 'varchar(100)' },
      { name: 'brand_id', type: 'integer', fk: 'vehicle_brands' },
      { name: 'category_id', type: 'integer', fk: 'vehicle_categories' },
      { name: 'year', type: 'integer' },
      { name: 'is_active', type: 'boolean' },
      { name: 'created_at', type: 'timestamp' },
    ]
  },
  {
    name: 'services_master',
    label: 'Servicios (Maestro)',
    color: '#b45309',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'code', type: 'varchar(50)', uk: true },
      { name: 'name', type: 'varchar(200)' },
      { name: 'description', type: 'text' },
      { name: 'is_active', type: 'boolean' },
      { name: 'created_at', type: 'timestamp' },
      { name: 'updated_at', type: 'timestamp' },
    ]
  },
  {
    name: 'service_details',
    label: 'Detalles de Servicios',
    color: '#b45309',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'service_id', type: 'integer', fk: 'services_master' },
      { name: 'model_id', type: 'integer', fk: 'vehicle_models' },
      { name: 'category_id', type: 'integer', fk: 'vehicle_categories' },
      { name: 'base_price', type: 'numeric(10,2)' },
      { name: 'estimated_hours', type: 'numeric(5,2)' },
      { name: 'is_active', type: 'boolean' },
      { name: 'created_at', type: 'timestamp' },
      { name: 'updated_at', type: 'timestamp' },
    ]
  },
  {
    name: 'quotes',
    label: 'Cotizaciones',
    color: ORANGE,
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'quote_number', type: 'varchar(50)', uk: true },
      { name: 'customer_id', type: 'integer', fk: 'customers' },
      { name: 'vehicle_model_id', type: 'integer', fk: 'vehicle_models' },
      { name: 'vehicle_plate', type: 'varchar(20)' },
      { name: 'vehicle_year', type: 'integer' },
      { name: 'vehicle_vin', type: 'varchar(50)' },
      { name: 'notes', type: 'text' },
      { name: 'status', type: 'enum' },
      { name: 'created_by_id', type: 'integer', fk: 'employees' },
      { name: 'total_amount', type: 'numeric(12,2)' },
      { name: 'created_at', type: 'timestamp' },
      { name: 'updated_at', type: 'timestamp' },
    ]
  },
  {
    name: 'quote_items',
    label: 'Ítems de Cotización',
    color: ORANGE,
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'quote_id', type: 'integer', fk: 'quotes' },
      { name: 'service_id', type: 'integer', fk: 'services_master' },
      { name: 'service_detail_id', type: 'integer', fk: 'service_details' },
      { name: 'description', type: 'varchar(300)' },
      { name: 'unit_price', type: 'numeric(10,2)' },
      { name: 'quantity', type: 'integer' },
      { name: 'subtotal', type: 'numeric(12,2)' },
      { name: 'created_at', type: 'timestamp' },
    ]
  },
  {
    name: 'work_orders',
    label: 'Órdenes de Trabajo',
    color: '#dc2626',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'order_number', type: 'varchar(50)', uk: true },
      { name: 'quote_id', type: 'integer', fk: 'quotes' },
      { name: 'customer_id', type: 'integer', fk: 'customers' },
      { name: 'vehicle_model_id', type: 'integer', fk: 'vehicle_models' },
      { name: 'vehicle_plate', type: 'varchar(20)' },
      { name: 'vehicle_year', type: 'integer' },
      { name: 'vehicle_vin', type: 'varchar(50)' },
      { name: 'status', type: 'enum' },
      { name: 'notes', type: 'text' },
      { name: 'total_amount', type: 'numeric(12,2)' },
      { name: 'created_by_id', type: 'integer', fk: 'employees' },
      { name: 'closed_by_id', type: 'integer', fk: 'employees', nullable: true },
      { name: 'closed_at', type: 'timestamp' },
      { name: 'created_at', type: 'timestamp' },
      { name: 'updated_at', type: 'timestamp' },
    ]
  },
  {
    name: 'work_order_items',
    label: 'Ítems de Orden de Trabajo',
    color: '#dc2626',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'work_order_id', type: 'integer', fk: 'work_orders' },
      { name: 'service_id', type: 'integer', fk: 'services_master' },
      { name: 'description', type: 'varchar(300)' },
      { name: 'unit_price', type: 'numeric(10,2)' },
      { name: 'quantity', type: 'integer' },
      { name: 'subtotal', type: 'numeric(12,2)' },
      { name: 'is_completed', type: 'boolean' },
      { name: 'completed_at', type: 'timestamp' },
      { name: 'created_at', type: 'timestamp' },
    ]
  },
  {
    name: 'work_order_services_completed',
    label: 'Servicios Completados (Auditoría)',
    color: '#6d28d9',
    columns: [
      { name: 'id', type: 'serial', pk: true },
      { name: 'work_order_item_id', type: 'integer', fk: 'work_order_items' },
      { name: 'completed_by_id', type: 'integer', fk: 'employees' },
      { name: 'completed_at', type: 'timestamp' },
      { name: 'notes', type: 'text' },
    ]
  },
  {
    name: 'work_order_item_mechanics',
    label: 'Mecánicos por Ítem (PK compuesta)',
    color: '#6d28d9',
    columns: [
      { name: 'work_order_item_id', type: 'integer', pk: true, fk: 'work_order_items' },
      { name: 'mechanic_id', type: 'integer', pk: true, fk: 'employees' },
      { name: 'assigned_at', type: 'timestamp' },
    ]
  },
];

// ─── Layout: 4 columns ───────────────────────────────────────────────────────
const startY = MT + 80;
const colCount = 4;
const gutter = 14;
const colW = (W - ML * 2 - gutter * (colCount - 1)) / colCount;
const headerH = 26;
const rowH = 16;
const padX = 8;

const positions = {};

// Two passes: first calculate heights, then place tables
// Arrange in a fixed 4×4 grid with smart ordering
const gridOrder = [
  'employee_classifications', 'employees', 'customers', 'vehicle_brands',
  'vehicle_categories', 'vehicle_models', 'services_master', 'service_details',
  'quotes', 'quote_items', 'work_orders', 'work_order_items',
  'work_order_services_completed', 'work_order_item_mechanics',
];

const tableHeights = {};
for (const t of tables) {
  tableHeights[t.name] = headerH + t.columns.length * rowH + 4;
}

// Track y per column
const colYCursor = [startY, startY, startY, startY];

for (let i = 0; i < gridOrder.length; i++) {
  const col = i % colCount;
  const x = ML + col * (colW + gutter);
  const y = colYCursor[col];
  const tName = gridOrder[i];
  const table = tables.find(t => t.name === tName);
  if (!table) continue;

  positions[tName] = { x, y, w: colW, h: tableHeights[tName] };
  colYCursor[col] += tableHeights[tName] + gutter;
}

// ─── Draw tables ─────────────────────────────────────────────────────────────
function drawTable(t) {
  const { x, y, w, h } = positions[t.name];

  // Shadow effect
  doc.rect(x + 2, y + 2, w, h).fill('#e8e8e8');

  // Table box
  doc.rect(x, y, w, h).fill(WHITE).stroke(BORDER_GRAY);
  doc.lineWidth(0.5);

  // Header
  doc.rect(x, y, w, headerH).fill(t.color);

  // Table name
  doc.font('Helvetica-Bold').fontSize(8).fillColor(WHITE);
  doc.text(t.name, x + padX, y + 7, { width: w - 16, ellipsis: true });

  // Label subtitle
  doc.font('Helvetica').fontSize(6).fillColor('rgba(255,255,255,0.75)');
  doc.text(t.label, x + padX, y + 17, { width: w - 16, ellipsis: true });

  // Columns
  for (let i = 0; i < t.columns.length; i++) {
    const col = t.columns[i];
    const rowY = y + headerH + i * rowH;
    const isLast = i === t.columns.length - 1;

    // Alternate row background
    if (i % 2 === 0) {
      doc.rect(x, rowY, w, rowH).fill('#fafafa');
    }

    // Bottom border (except last)
    if (!isLast) {
      doc.moveTo(x, rowY + rowH).lineTo(x + w, rowY + rowH).strokeColor('#eeeeee').lineWidth(0.3).stroke();
    }

    // PK badge
    if (col.pk && !col.fk) {
      doc.roundedRect(x + padX, rowY + 3, 14, 10, 2).fill('#fef9c3');
      doc.font('Helvetica-Bold').fontSize(5).fillColor('#854d0e').text('PK', x + padX + 2, rowY + 5);
    }

    // FK badge
    if (col.fk) {
      const color = col.pk ? '#fee2e2' : '#dbeafe';
      const textColor = col.pk ? '#991b1b' : '#1e40af';
      const label = col.pk ? 'PK/FK' : 'FK';
      const bw = col.pk ? 22 : 14;
      doc.roundedRect(x + padX, rowY + 3, bw, 10, 2).fill(color);
      doc.font('Helvetica-Bold').fontSize(5).fillColor(textColor).text(label, x + padX + 2, rowY + 5);
    }

    // UK badge
    if (col.uk) {
      doc.roundedRect(x + padX, rowY + 3, 14, 10, 2).fill('#dcfce7');
      doc.font('Helvetica-Bold').fontSize(5).fillColor('#166534').text('UK', x + padX + 2, rowY + 5);
    }

    const badgeW = col.pk || col.fk || col.uk ? 26 : 0;

    // Column name
    const nameColor = col.pk ? '#7c3aed' : col.fk ? '#1d4ed8' : BLACK;
    doc.font(col.pk || col.fk ? 'Helvetica-Bold' : 'Helvetica').fontSize(7).fillColor(nameColor);
    doc.text(col.name, x + padX + badgeW, rowY + 5, { width: w * 0.55, ellipsis: true });

    // Type (right aligned)
    doc.font('Helvetica').fontSize(6).fillColor('#999999');
    doc.text(col.type, x + w * 0.56, rowY + 5, { width: w * 0.40, align: 'right' });
  }

  // Border around table
  doc.rect(x, y, w, h).lineWidth(1).stroke(t.color);
}

for (const t of tables) {
  drawTable(t);
}

// ─── Relationships legend ─────────────────────────────────────────────────────
// We'll add a relationships section on a new page
doc.addPage({ size: 'A3', layout: 'landscape' });
doc.rect(0, 0, W, H).fill('#fafafa');

// Header bar
doc.rect(0, 0, W, 72).fill('#1a1a1a');
doc.roundedRect(ML, 14, 44, 44, 6).fill(ORANGE);
doc.font('Helvetica-Bold').fontSize(20).fillColor(WHITE).text('AD', ML + 7, 26);
doc.font('Helvetica-Bold').fontSize(18).fillColor(WHITE).text('AutoDinamic', ML + 54, 16);
doc.font('Helvetica').fontSize(10).fillColor('#aaaaaa').text('Relaciones entre Tablas y Descripción del Esquema', ML + 54, 38);

// ─── Relationships table ──────────────────────────────────────────────────────
const relations = [
  { from: 'vehicle_models.brand_id', to: 'vehicle_brands.id', type: 'N:1', desc: 'Un modelo pertenece a una marca' },
  { from: 'vehicle_models.category_id', to: 'vehicle_categories.id', type: 'N:1', desc: 'Un modelo pertenece a una categoría' },
  { from: 'service_details.service_id', to: 'services_master.id', type: 'N:1', desc: 'Detalle de precio para un servicio específico' },
  { from: 'service_details.model_id', to: 'vehicle_models.id', type: 'N:1', desc: 'Precio del servicio según modelo de vehículo' },
  { from: 'service_details.category_id', to: 'vehicle_categories.id', type: 'N:1', desc: 'Precio del servicio según categoría' },
  { from: 'quotes.customer_id', to: 'customers.id', type: 'N:1', desc: 'Cotización pertenece a un cliente' },
  { from: 'quotes.vehicle_model_id', to: 'vehicle_models.id', type: 'N:1', desc: 'Cotización para un modelo de vehículo' },
  { from: 'quotes.created_by_id', to: 'employees.id', type: 'N:1', desc: 'Empleado que creó la cotización' },
  { from: 'quote_items.quote_id', to: 'quotes.id', type: 'N:1 (CASCADE)', desc: 'Ítem de cotización pertenece a una cotización' },
  { from: 'quote_items.service_id', to: 'services_master.id', type: 'N:1', desc: 'Ítem referencia a un servicio del catálogo' },
  { from: 'quote_items.service_detail_id', to: 'service_details.id', type: 'N:1 (nullable)', desc: 'Ítem puede referenciar un precio específico' },
  { from: 'work_orders.quote_id', to: 'quotes.id', type: 'N:1', desc: 'Orden de trabajo generada desde una cotización' },
  { from: 'work_orders.customer_id', to: 'customers.id', type: 'N:1', desc: 'Orden pertenece a un cliente' },
  { from: 'work_orders.vehicle_model_id', to: 'vehicle_models.id', type: 'N:1', desc: 'Orden para un modelo de vehículo' },
  { from: 'work_orders.created_by_id', to: 'employees.id', type: 'N:1', desc: 'Empleado que creó la orden' },
  { from: 'work_orders.closed_by_id', to: 'employees.id', type: 'N:1 (nullable)', desc: 'Empleado que cerró la orden' },
  { from: 'work_order_items.work_order_id', to: 'work_orders.id', type: 'N:1 (CASCADE)', desc: 'Ítem pertenece a una orden de trabajo' },
  { from: 'work_order_items.service_id', to: 'services_master.id', type: 'N:1', desc: 'Ítem referencia a un servicio del catálogo' },
  { from: 'work_order_services_completed.work_order_item_id', to: 'work_order_items.id', type: 'N:1 (CASCADE)', desc: 'Registro de auditoría de servicio completado' },
  { from: 'work_order_services_completed.completed_by_id', to: 'employees.id', type: 'N:1', desc: 'Empleado que completó el servicio' },
  { from: 'work_order_item_mechanics.work_order_item_id', to: 'work_order_items.id', type: 'N:M (CASCADE)', desc: 'Mecánico asignado a un ítem de orden (PK compuesta)' },
  { from: 'work_order_item_mechanics.mechanic_id', to: 'employees.id', type: 'N:M', desc: 'Empleado asignado como mecánico al ítem' },
];

const relY = MT + 80;
const relRowH = 18;
const colWidths = [220, 210, 120, 280];
const headers = ['Tabla Origen (FK)', 'Tabla Destino (PK)', 'Cardinalidad', 'Descripción'];
const headerColors = ['#1a1a1a', '#1a1a1a', '#1a1a1a', '#1a1a1a'];

// Draw relation table header
let xOff = ML;
for (let i = 0; i < headers.length; i++) {
  doc.rect(xOff, relY, colWidths[i], relRowH).fill(BLACK);
  doc.font('Helvetica-Bold').fontSize(8).fillColor(WHITE);
  doc.text(headers[i], xOff + 6, relY + 5, { width: colWidths[i] - 8 });
  xOff += colWidths[i];
}

// Draw rows
for (let r = 0; r < relations.length; r++) {
  const rel = relations[r];
  const rowY = relY + relRowH + r * relRowH;
  const bg = r % 2 === 0 ? WHITE : '#f7f7f7';

  xOff = ML;
  const cells = [rel.from, rel.to, rel.type, rel.desc];
  for (let c = 0; c < cells.length; c++) {
    doc.rect(xOff, rowY, colWidths[c], relRowH).fill(bg).stroke(BORDER_GRAY).lineWidth(0.3);

    const isOrange = c === 0 && rel.from.includes('_id');
    const isGreen = c === 2 && rel.type.includes('CASCADE');
    const textColor = isGreen ? '#166534' : c === 2 ? '#1d4ed8' : BLACK;

    doc.font(c === 0 || c === 1 ? 'Helvetica-Bold' : 'Helvetica').fontSize(7).fillColor(textColor);
    doc.text(cells[c], xOff + 6, rowY + 5, { width: colWidths[c] - 10, ellipsis: true });
    xOff += colWidths[c];
  }
}

// ─── Legend for badges ────────────────────────────────────────────────────────
const legendY = relY + relRowH * (relations.length + 1) + 24;
doc.font('Helvetica-Bold').fontSize(10).fillColor(BLACK).text('Leyenda de Columnas', ML, legendY);

const badges = [
  { bg: '#fef9c3', text: 'PK', textColor: '#854d0e', desc: 'Clave primaria (Primary Key)' },
  { bg: '#dbeafe', text: 'FK', textColor: '#1e40af', desc: 'Clave foránea (Foreign Key)' },
  { bg: '#fee2e2', text: 'PK/FK', textColor: '#991b1b', desc: 'Columna que es ambas claves (PK compuesta con FK)' },
  { bg: '#dcfce7', text: 'UK', textColor: '#166534', desc: 'Valor único (Unique Key)' },
];

let bx = ML;
for (const b of badges) {
  doc.roundedRect(bx, legendY + 18, b.text === 'PK/FK' ? 26 : 18, 14, 3).fill(b.bg);
  doc.font('Helvetica-Bold').fontSize(6).fillColor(b.textColor).text(b.text, bx + 2, legendY + 23);
  doc.font('Helvetica').fontSize(8).fillColor(GRAY).text(b.desc, bx + (b.text === 'PK/FK' ? 30 : 22), legendY + 21);
  bx += 220;
}

// ─── Footer ───────────────────────────────────────────────────────────────────
const footerY = H - 30;
doc.moveTo(ML, footerY - 6).lineTo(W - ML, footerY - 6).strokeColor(BORDER_GRAY).lineWidth(0.5).stroke();
doc.font('Helvetica').fontSize(8).fillColor('#aaaaaa')
  .text('AutoDinamic — Sistema de Gestión de Taller Automotriz', ML, footerY, { align: 'left' });
doc.text('Generado automáticamente desde el esquema Drizzle ORM', ML, footerY, { align: 'right', width: W - ML * 2 });

// ─── Footer page 1 ────────────────────────────────────────────────────────────
const pages = doc.bufferedPageRange();
for (let i = 0; i < pages.count; i++) {
  doc.switchToPage(pages.start + i);
  const footY = H - 30;
  doc.moveTo(ML, footY - 6).lineTo(W - ML, footY - 6).strokeColor(BORDER_GRAY).lineWidth(0.5).stroke();
  doc.font('Helvetica').fontSize(8).fillColor('#aaaaaa')
    .text(`AutoDinamic — Diagrama de Base de Datos`, ML, footY, { align: 'left' });
  doc.text(`Página ${i + 1} de ${pages.count}`, ML, footY, { align: 'right', width: W - ML * 2 });
}

doc.end();

stream.on('finish', () => {
  console.log(`PDF generado: ${outputPath}`);
});

stream.on('error', (err) => {
  console.error('Error:', err);
  process.exit(1);
});
