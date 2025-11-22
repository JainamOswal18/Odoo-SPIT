import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to database
const dbPath = path.join(__dirname, 'database', 'stockmaster.db');
const db = new Database(dbPath);

console.log('🌱 Starting database seeding...\n');

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON');

// Helper function to hash password synchronously
const hashPasswordSync = (password) => {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(password, salt);
};

try {
  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  db.exec(`
    DELETE FROM move_history;
    DELETE FROM operation_lines;
    DELETE FROM operations;
    DELETE FROM stock;
    DELETE FROM locations;
    DELETE FROM warehouses;
    DELETE FROM products;
    DELETE FROM users;
    DELETE FROM otp_codes;
  `);
  console.log('✅ Existing data cleared\n');

  // Seed Users
  console.log('👥 Seeding users...');
  const hashedPassword = hashPasswordSync('password123');

  const users = [
    { login_id: 'admin', email: 'admin@stockmaster.com', name: 'Admin User', role: 'admin', mobile: '9876543210' },
    { login_id: 'manager1', email: 'manager@stockmaster.com', name: 'Manager User', role: 'inventory_manager', mobile: '9876543211' },
    { login_id: 'staff1', email: 'staff@stockmaster.com', name: 'Staff User', role: 'warehouse_staff', mobile: '9876543212' },
    { login_id: 'john_doe', email: 'john.doe@stockmaster.com', name: 'John Doe', role: 'warehouse_staff', mobile: '9876543213' },
    { login_id: 'jane_smith', email: 'jane.smith@stockmaster.com', name: 'Jane Smith', role: 'inventory_manager', mobile: '9876543214' },
  ];

  const userStmt = db.prepare('INSERT INTO users (login_id, email, password_hash, name, role, mobile) VALUES (?, ?, ?, ?, ?, ?)');
  users.forEach(user => {
    userStmt.run(user.login_id, user.email, hashedPassword, user.name, user.role, user.mobile);
  });
  console.log(`✅ Created ${users.length} users (password: password123)\n`);

  // Seed Warehouses
  console.log('🏢 Seeding warehouses...');
  const warehouses = [
    { name: 'Main Warehouse', short_code: 'MW01', address: 'Plot 123, Industrial Area, Mumbai, Maharashtra 400001' },
    { name: 'North Distribution Center', short_code: 'NDC1', address: '45 Logistics Park, Delhi, NCR 110001' },
    { name: 'South Hub', short_code: 'SH01', address: '78 Warehouse Complex, Bangalore, Karnataka 560001' },
    { name: 'West Storage', short_code: 'WS01', address: '12 Supply Chain Road, Pune, Maharashtra 411001' },
  ];

  const warehouseStmt = db.prepare('INSERT INTO warehouses (name, short_code, address) VALUES (?, ?, ?)');
  const warehouseIds = warehouses.map(wh => warehouseStmt.run(wh.name, wh.short_code, wh.address).lastInsertRowid);
  console.log(`✅ Created ${warehouses.length} warehouses\n`);

  // Seed Locations
  console.log('📍 Seeding locations...');
  const locations = [];
  const locationTypes = ['Receiving Area', 'Storage Zone A', 'Storage Zone B', 'Storage Zone C', 'Picking Area', 'Shipping Area', 'Quarantine', 'Returns Section'];

  const locationStmt = db.prepare('INSERT INTO locations (warehouse_id, name) VALUES (?, ?)');
  warehouseIds.forEach(whId => {
    locationTypes.forEach(locType => {
      const locId = locationStmt.run(whId, locType).lastInsertRowid;
      locations.push(locId);
    });
  });
  console.log(`✅ Created ${locations.length} locations\n`);

  // Seed Products
  console.log('📦 Seeding products...');
  const products = [
    // Electronics
    { name: 'Laptop Dell XPS 15', sku: 'ELEC-LAP-001', category: 'Electronics', unit: 'Units', cost: 85000, reorder: 10 },
    { name: 'MacBook Pro 16"', sku: 'ELEC-LAP-002', category: 'Electronics', unit: 'Units', cost: 200000, reorder: 5 },
    { name: 'Wireless Mouse Logitech', sku: 'ELEC-ACC-001', category: 'Electronics', unit: 'Units', cost: 1500, reorder: 50 },
    { name: 'Mechanical Keyboard RGB', sku: 'ELEC-ACC-002', category: 'Electronics', unit: 'Units', cost: 3500, reorder: 30 },
    { name: 'USB-C Hub 7-in-1', sku: 'ELEC-ACC-003', category: 'Electronics', unit: 'Units', cost: 2000, reorder: 40 },
    { name: 'External SSD 1TB', sku: 'ELEC-STOR-001', category: 'Electronics', unit: 'Units', cost: 8000, reorder: 20 },
    { name: 'Webcam 4K Logitech', sku: 'ELEC-ACC-004', category: 'Electronics', unit: 'Units', cost: 12000, reorder: 15 },
    { name: 'Headphones Sony WH-1000XM5', sku: 'ELEC-AUD-001', category: 'Electronics', unit: 'Units', cost: 25000, reorder: 10 },

    // Office Supplies
    { name: 'A4 Paper Ream (500 sheets)', sku: 'OFF-PAP-001', category: 'Office Supplies', unit: 'Reams', cost: 300, reorder: 100 },
    { name: 'Ballpoint Pen Black (Box of 50)', sku: 'OFF-PEN-001', category: 'Office Supplies', unit: 'Boxes', cost: 150, reorder: 80 },
    { name: 'Notebooks Spiral A5', sku: 'OFF-NB-001', category: 'Office Supplies', unit: 'Units', cost: 50, reorder: 200 },
    { name: 'Stapler Heavy Duty', sku: 'OFF-TOOL-001', category: 'Office Supplies', unit: 'Units', cost: 200, reorder: 30 },
    { name: 'File Folders (Pack of 25)', sku: 'OFF-FILE-001', category: 'Office Supplies', unit: 'Packs', cost: 250, reorder: 50 },

    // Furniture
    { name: 'Office Chair Ergonomic', sku: 'FURN-CHR-001', category: 'Furniture', unit: 'Units', cost: 8500, reorder: 20 },
    { name: 'Standing Desk Adjustable', sku: 'FURN-DSK-001', category: 'Furniture', unit: 'Units', cost: 15000, reorder: 10 },
    { name: 'Meeting Table 6-seater', sku: 'FURN-TBL-001', category: 'Furniture', unit: 'Units', cost: 25000, reorder: 5 },
    { name: 'Filing Cabinet 4-drawer', sku: 'FURN-CAB-001', category: 'Furniture', unit: 'Units', cost: 12000, reorder: 8 },

    // IT Equipment
    { name: 'Network Switch 24-port', sku: 'IT-NET-001', category: 'IT Equipment', unit: 'Units', cost: 15000, reorder: 5 },
    { name: 'Ethernet Cable Cat6 (100m)', sku: 'IT-CBL-001', category: 'IT Equipment', unit: 'Rolls', cost: 2000, reorder: 20 },
    { name: 'WiFi Router Enterprise', sku: 'IT-NET-002', category: 'IT Equipment', unit: 'Units', cost: 8000, reorder: 10 },
    { name: 'UPS 2000VA', sku: 'IT-PWR-001', category: 'IT Equipment', unit: 'Units', cost: 18000, reorder: 8 },

    // Packaging Materials
    { name: 'Cardboard Box Large (Pack of 50)', sku: 'PKG-BOX-001', category: 'Packaging', unit: 'Packs', cost: 1500, reorder: 100 },
    { name: 'Bubble Wrap Roll 100m', sku: 'PKG-WRAP-001', category: 'Packaging', unit: 'Rolls', cost: 800, reorder: 50 },
    { name: 'Packing Tape Clear (Pack of 6)', sku: 'PKG-TAPE-001', category: 'Packaging', unit: 'Packs', cost: 300, reorder: 80 },
    { name: 'Shipping Labels (Pack of 500)', sku: 'PKG-LBL-001', category: 'Packaging', unit: 'Packs', cost: 400, reorder: 60 },
  ];

  const productStmt = db.prepare('INSERT INTO products (name, sku, category, unit_of_measure, per_unit_cost, reorder_level) VALUES (?, ?, ?, ?, ?, ?)');
  const productIds = products.map(p => productStmt.run(p.name, p.sku, p.category, p.unit, p.cost, p.reorder).lastInsertRowid);
  console.log(`✅ Created ${products.length} products\n`);

  // Seed Stock (distribute products across locations)
  console.log('📊 Seeding stock...');
  const stockStmt = db.prepare('INSERT INTO stock (product_id, location_id, quantity_on_hand, quantity_available) VALUES (?, ?, ?, ?)');
  let stockCount = 0;

  productIds.forEach((prodId, idx) => {
    // Add stock to 2-4 random locations per product
    const numLocations = Math.floor(Math.random() * 3) + 2;
    const shuffledLocations = [...locations].sort(() => Math.random() - 0.5);

    for (let i = 0; i < numLocations; i++) {
      const quantity = Math.floor(Math.random() * 200) + 20;
      stockStmt.run(prodId, shuffledLocations[i], quantity, quantity);
      stockCount++;
    }
  });
  console.log(`✅ Created ${stockCount} stock records\n`);

  // Seed Operations
  console.log('🔄 Seeding operations...');
  const opStmt = db.prepare('INSERT INTO operations (reference, type, status, from_location_id, to_location_id, contact, responsible, schedule_date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const opLineStmt = db.prepare('INSERT INTO operation_lines (operation_id, product_id, quantity) VALUES (?, ?, ?)');

  const suppliers = ['Tech Suppliers Inc', 'Office Depot', 'Global Electronics', 'Furniture Plus', 'IT Solutions Ltd'];
  const customers = ['ABC Corporation', 'XYZ Industries', 'Tech Startup Co', 'Retail Chain Ltd', 'E-commerce Giant'];
  const statuses = ['draft', 'waiting', 'ready', 'done'];

  let opCount = 0;

  // Helper to generate random date within last N days
  const randomDate = (daysAgo) => {
    const date = new Date(Date.now() - Math.random() * daysAgo * 24 * 60 * 60 * 1000);
    return date.toISOString();
  };

  // Create 30 Receipt Operations
  for (let i = 0; i < 30; i++) {
    const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const scheduleDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const createdAt = randomDate(30);

    const opId = opStmt.run(`WH/IN/${String(i + 1).padStart(4, '0')}`, 'receipt', status, null, location, supplier, 'John Doe', scheduleDate, createdAt).lastInsertRowid;

    // Add 1-5 products to this operation
    const numProducts = Math.floor(Math.random() * 5) + 1;
    for (let j = 0; j < numProducts; j++) {
      const prodId = productIds[Math.floor(Math.random() * productIds.length)];
      const qty = Math.floor(Math.random() * 100) + 10;
      opLineStmt.run(opId, prodId, qty);
    }
    opCount++;
  }

  // Create 25 Delivery Operations
  for (let i = 0; i < 25; i++) {
    const customer = customers[Math.floor(Math.random() * customers.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const scheduleDate = new Date(Date.now() - Math.random() * 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const createdAt = randomDate(20);

    const opId = opStmt.run(`WH/OUT/${String(i + 1).padStart(4, '0')}`, 'delivery', status, location, null, customer, 'Jane Smith', scheduleDate, createdAt).lastInsertRowid;

    const numProducts = Math.floor(Math.random() * 4) + 1;
    for (let j = 0; j < numProducts; j++) {
      const prodId = productIds[Math.floor(Math.random() * productIds.length)];
      const qty = Math.floor(Math.random() * 50) + 5;
      opLineStmt.run(opId, prodId, qty);
    }
    opCount++;
  }

  // Create 15 Transfer Operations
  for (let i = 0; i < 15; i++) {
    const fromLoc = locations[Math.floor(Math.random() * locations.length)];
    let toLoc = locations[Math.floor(Math.random() * locations.length)];
    while (toLoc === fromLoc) toLoc = locations[Math.floor(Math.random() * locations.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const scheduleDate = new Date(Date.now() - Math.random() * 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const createdAt = randomDate(15);

    const opId = opStmt.run(`WH/INT/${String(i + 1).padStart(4, '0')}`, 'transfer', status, fromLoc, toLoc, 'Internal Transfer', 'Admin User', scheduleDate, createdAt).lastInsertRowid;

    const numProducts = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < numProducts; j++) {
      const prodId = productIds[Math.floor(Math.random() * productIds.length)];
      const qty = Math.floor(Math.random() * 30) + 5;
      opLineStmt.run(opId, prodId, qty);
    }
    opCount++;
  }

  // Create 10 Adjustment Operations
  for (let i = 0; i < 10; i++) {
    const location = locations[Math.floor(Math.random() * locations.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const scheduleDate = new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const createdAt = randomDate(10);

    const opId = opStmt.run(`WH/ADJ/${String(i + 1).padStart(4, '0')}`, 'adjustment', status, null, location, 'Stock Count', 'Manager User', scheduleDate, createdAt).lastInsertRowid;

    const numProducts = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < numProducts; j++) {
      const prodId = productIds[Math.floor(Math.random() * productIds.length)];
      const qty = Math.floor(Math.random() * 20) + 1;
      opLineStmt.run(opId, prodId, qty);
    }
    opCount++;
  }

  console.log(`✅ Created ${opCount} operations\n`);

  // Seed Move History (for completed operations)
  console.log('📋 Seeding move history...');
  const moveStmt = db.prepare('INSERT INTO move_history (reference, contact, from_location, to_location, product_id, product_name, quantity, status, operation_type, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  let moveCount = 0;

  // Create historical moves over the last 30 days
  for (let i = 0; i < 100; i++) {
    const prodIdx = Math.floor(Math.random() * products.length);
    const qty = Math.floor(Math.random() * 50) + 5;
    const opType = ['receipt', 'delivery', 'transfer'][Math.floor(Math.random() * 3)];
    const moveDate = randomDate(30);

    let fromLoc, toLoc;
    if (opType === 'receipt') {
      fromLoc = 'Vendor';
      toLoc = 'Storage Zone A';
    } else if (opType === 'delivery') {
      fromLoc = 'Storage Zone B';
      toLoc = 'Customer';
    } else {
      fromLoc = 'Storage Zone A';
      toLoc = 'Storage Zone C';
    }

    moveStmt.run(
      `${opType.toUpperCase()}/${String(i + 1).padStart(5, '0')}`,
      suppliers[Math.floor(Math.random() * suppliers.length)],
      fromLoc,
      toLoc,
      productIds[prodIdx],
      products[prodIdx].name,
      qty,
      'done',
      opType,
      moveDate
    );
    moveCount++;
  }

  console.log(`✅ Created ${moveCount} move history records\n`);

  console.log('✅ Database seeding completed successfully! 🎉\n');
  console.log('📊 Summary:');
  console.log(`   - ${users.length} users`);
  console.log(`   - ${warehouses.length} warehouses`);
  console.log(`   - ${locations.length} locations`);
  console.log(`   - ${products.length} products`);
  console.log(`   - ${stockCount} stock records`);
  console.log(`   - ${opCount} operations`);
  console.log(`   - ${moveCount} move history records\n`);
  console.log('🔐 Login credentials:');
  console.log('   Login ID: admin');
  console.log('   Password: password123\n');
  console.log('   Login ID: manager1');
  console.log('   Password: password123\n');
  console.log('   Login ID: staff1');
  console.log('   Password: password123\n');

} catch (error) {
  console.error('❌ Error seeding database:', error);
  process.exit(1);
} finally {
  db.close();
}
