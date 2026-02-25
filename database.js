const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'inventory.db');

function initDatabase() {
  const db = new Database(DB_PATH);

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      price REAL NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const count = db.prepare('SELECT COUNT(*) as count FROM products').get();
  if (count.count === 0) {
    seedDatabase(db);
  }

  return db;
}

function seedDatabase(db) {
  const insert = db.prepare(`
    INSERT INTO products (name, category, quantity, price, sku, description)
    VALUES (@name, @category, @quantity, @price, @sku, @description)
  `);

  const products = [
    { name: 'KTM 450 SX-F', category: 'Bikes', quantity: 5, price: 10999.99, sku: 'BIKE-001', description: 'High-performance 450cc motocross race bike, fuel-injected, ready to race' },
    { name: 'Honda CRF250R', category: 'Bikes', quantity: 4, price: 8499.99, sku: 'BIKE-002', description: '250cc four-stroke motocross bike with Unicam engine and twin-spar aluminum frame' },
    { name: 'Yamaha YZ125', category: 'Bikes', quantity: 6, price: 7299.99, sku: 'BIKE-003', description: 'Iconic 125cc two-stroke lightweight MX bike, perfect for technical tracks' },
    { name: 'Husqvarna FC350', category: 'Bikes', quantity: 3, price: 10299.99, sku: 'BIKE-004', description: 'Versatile 350cc motocross bike combining lightweight chassis with strong power' },
    { name: 'Fox Racing V3 Helmet', category: 'Helmets', quantity: 22, price: 349.99, sku: 'HELM-001', description: 'MIPS-equipped MX helmet with composite shell and magnetically secured cheek pads' },
    { name: 'Bell Moto-9 Flex Helmet', category: 'Helmets', quantity: 15, price: 419.99, sku: 'HELM-002', description: 'Premium MX helmet featuring Flex energy management system and carbon fiber shell' },
    { name: 'Alpinestars Tech 10 Boots', category: 'Protective Gear', quantity: 18, price: 599.99, sku: 'GEAR-001', description: 'Top-of-the-line MX boots with microfibre construction and replaceable sole' },
    { name: 'Fox Racing Titan Sport Knee Guards', category: 'Protective Gear', quantity: 30, price: 79.99, sku: 'GEAR-002', description: 'Lightweight motocross knee guards with CE Level 1 impact protection' },
    { name: 'Leatt GPX 5.5 Body Vest', category: 'Protective Gear', quantity: 12, price: 249.99, sku: 'GEAR-003', description: 'Chest and back protector with 3DF AirFit foam, CE Level 1 certified' },
    { name: 'Dunlop MX33 Rear Tyre 110/90-19', category: 'Tyres & Wheels', quantity: 40, price: 84.99, sku: 'TYRE-001', description: 'Soft/intermediate terrain rear tyre with aggressive tread blocks for maximum traction' },
    { name: 'Dunlop MX33 Front Tyre 80/100-21', category: 'Tyres & Wheels', quantity: 40, price: 74.99, sku: 'TYRE-002', description: 'Soft/intermediate terrain front tyre matching the MX33 rear' },
    { name: 'Excel Takasago Rear Wheel 19"', category: 'Tyres & Wheels', quantity: 10, price: 319.99, sku: 'TYRE-003', description: 'Complete rear wheel with Excel rim and talon hub, 36-spoke' },
    { name: 'Renthal Fatbar 821 Handlebar', category: 'Parts & Accessories', quantity: 25, price: 89.99, sku: 'PART-001', description: 'Lightweight aluminium motocross handlebar, low bend, 28.6mm clamp diameter' },
    { name: 'Pro Circuit Ti-6 Exhaust Silencer', category: 'Parts & Accessories', quantity: 8, price: 399.99, sku: 'PART-002', description: 'Titanium slip-on silencer for CRF250R, significant weight savings over stock' },
    { name: 'Twin Air Air Filter – Universal', category: 'Parts & Accessories', quantity: 60, price: 24.99, sku: 'PART-003', description: 'High-flow foam air filter for maximum engine breathing, fits most MX bikes' },
    { name: 'Boyesen Supercooler Water Pump Kit', category: 'Parts & Accessories', quantity: 14, price: 129.99, sku: 'PART-004', description: 'High-flow water pump cover and impeller kit for improved engine cooling' },
    { name: 'Fox Racing 180 Lux Jersey', category: 'Apparel', quantity: 50, price: 49.99, sku: 'APPR-001', description: 'Lightweight MX jersey with moisture-wicking fabric and race-fit cut' },
    { name: 'Fly Racing Kinetic Pants', category: 'Apparel', quantity: 35, price: 109.99, sku: 'APPR-002', description: 'Durable MX pants with pre-curved knees, stretch panels and silicone grip waistband' },
    { name: 'Motul 5100 4T 10W-40 Engine Oil 4L', category: 'Maintenance', quantity: 80, price: 34.99, sku: 'MANT-001', description: 'Semi-synthetic 4-stroke engine oil formulated for high-performance MX engines' },
    { name: 'Muc-Off MX Cleaning Kit', category: 'Maintenance', quantity: 45, price: 39.99, sku: 'MANT-002', description: 'Complete bike cleaning kit with biodegradable cleaner, brushes and detailing spray' },
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });

  insertMany(products);
  console.log('Database seeded with 20 products.');
}

module.exports = { initDatabase };
