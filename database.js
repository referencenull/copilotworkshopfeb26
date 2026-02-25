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
    { name: 'Wireless Keyboard', category: 'Electronics', quantity: 45, price: 79.99, sku: 'ELEC-001', description: 'Compact wireless keyboard with long battery life' },
    { name: 'USB-C Hub', category: 'Electronics', quantity: 30, price: 49.99, sku: 'ELEC-002', description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card slots' },
    { name: 'Ergonomic Mouse', category: 'Electronics', quantity: 60, price: 39.99, sku: 'ELEC-003', description: 'Vertical ergonomic mouse to reduce wrist strain' },
    { name: 'Standing Desk Mat', category: 'Furniture', quantity: 20, price: 89.99, sku: 'FURN-001', description: 'Anti-fatigue mat for standing desks, 36" x 24"' },
    { name: 'Monitor Stand', category: 'Furniture', quantity: 35, price: 34.99, sku: 'FURN-002', description: 'Adjustable aluminum monitor stand with storage' },
    { name: 'Webcam HD 1080p', category: 'Electronics', quantity: 25, price: 69.99, sku: 'ELEC-004', description: 'Full HD webcam with built-in microphone and autofocus' },
    { name: 'Noise Cancelling Headphones', category: 'Electronics', quantity: 15, price: 199.99, sku: 'ELEC-005', description: 'Over-ear headphones with active noise cancellation' },
    { name: 'Laptop Sleeve 15"', category: 'Accessories', quantity: 80, price: 24.99, sku: 'ACC-001', description: 'Water-resistant neoprene sleeve for 15-inch laptops' },
    { name: 'Cable Management Kit', category: 'Accessories', quantity: 55, price: 19.99, sku: 'ACC-002', description: 'Set of 50 reusable velcro cable ties in assorted sizes' },
    { name: 'Desk Organizer', category: 'Office Supplies', quantity: 40, price: 29.99, sku: 'OFFC-001', description: 'Bamboo desktop organizer with multiple compartments' },
    { name: 'Sticky Notes Pack', category: 'Office Supplies', quantity: 200, price: 9.99, sku: 'OFFC-002', description: 'Pack of 12 sticky note pads in assorted colors' },
    { name: 'Ballpoint Pens (12-pack)', category: 'Office Supplies', quantity: 150, price: 12.99, sku: 'OFFC-003', description: 'Smooth-writing ballpoint pens, black ink' },
    { name: 'Mechanical Keyboard', category: 'Electronics', quantity: 18, price: 129.99, sku: 'ELEC-006', description: 'Tenkeyless mechanical keyboard with Cherry MX switches' },
    { name: 'HDMI Cable 2m', category: 'Electronics', quantity: 75, price: 14.99, sku: 'ELEC-007', description: 'High-speed HDMI cable supporting 4K@60Hz' },
    { name: 'Wireless Charger Pad', category: 'Electronics', quantity: 50, price: 29.99, sku: 'ELEC-008', description: '15W fast wireless charging pad compatible with Qi devices' },
    { name: 'Blue Light Glasses', category: 'Accessories', quantity: 30, price: 34.99, sku: 'ACC-003', description: 'Anti blue light glasses for screen use' },
    { name: 'Laptop Cooling Pad', category: 'Electronics', quantity: 22, price: 44.99, sku: 'ELEC-009', description: 'Dual-fan cooling pad for laptops up to 17 inches' },
    { name: 'Whiteboard 90x60cm', category: 'Office Supplies', quantity: 12, price: 59.99, sku: 'OFFC-004', description: 'Magnetic dry-erase whiteboard with aluminium frame' },
    { name: 'Ergonomic Chair Cushion', category: 'Furniture', quantity: 28, price: 49.99, sku: 'FURN-003', description: 'Memory foam seat cushion with coccyx cutout for back pain relief' },
    { name: 'Smart Power Strip', category: 'Electronics', quantity: 38, price: 54.99, sku: 'ELEC-010', description: '6-outlet smart power strip with USB ports and surge protection' },
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });

  insertMany(products);
  console.log('Database seeded with 20 products.');
}

module.exports = { initDatabase };
