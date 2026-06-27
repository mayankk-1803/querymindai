const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'sandbox.db');

// Delete existing sandbox to ensure a fresh seed
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

const db = new sqlite3.Database(dbPath);

// Wrap db.run in a promise
const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

async function seed() {
  console.log('Seeding SQLite Sandbox Database (Promise-based)...');

  try {
    // Create tables
    await runQuery(`CREATE TABLE Categories (
      CategoryID INTEGER PRIMARY KEY AUTOINCREMENT,
      CategoryName TEXT NOT NULL,
      Description TEXT
    )`);

    await runQuery(`CREATE TABLE Suppliers (
      SupplierID INTEGER PRIMARY KEY AUTOINCREMENT,
      SupplierName TEXT NOT NULL,
      ContactName TEXT,
      Country TEXT
    )`);

    await runQuery(`CREATE TABLE Products (
      ProductID INTEGER PRIMARY KEY AUTOINCREMENT,
      ProductName TEXT NOT NULL,
      CategoryID INTEGER,
      SupplierID INTEGER,
      Price REAL NOT NULL,
      Description TEXT,
      FOREIGN KEY(CategoryID) REFERENCES Categories(CategoryID),
      FOREIGN KEY(SupplierID) REFERENCES Suppliers(SupplierID)
    )`);

    await runQuery(`CREATE TABLE Customers (
      CustomerID INTEGER PRIMARY KEY AUTOINCREMENT,
      FirstName TEXT NOT NULL,
      LastName TEXT NOT NULL,
      Email TEXT UNIQUE NOT NULL,
      Country TEXT,
      RegistrationDate TEXT
    )`);

    await runQuery(`CREATE TABLE Orders (
      OrderID INTEGER PRIMARY KEY AUTOINCREMENT,
      CustomerID INTEGER,
      OrderDate TEXT,
      TotalAmount REAL NOT NULL,
      Status TEXT NOT NULL,
      FOREIGN KEY(CustomerID) REFERENCES Customers(CustomerID)
    )`);

    await runQuery(`CREATE TABLE OrderItems (
      OrderItemID INTEGER PRIMARY KEY AUTOINCREMENT,
      OrderID INTEGER,
      ProductID INTEGER,
      Quantity INTEGER NOT NULL,
      UnitPrice REAL NOT NULL,
      FOREIGN KEY(OrderID) REFERENCES Orders(OrderID),
      FOREIGN KEY(ProductID) REFERENCES Products(ProductID)
    )`);

    await runQuery(`CREATE TABLE Payments (
      PaymentID INTEGER PRIMARY KEY AUTOINCREMENT,
      OrderID INTEGER,
      PaymentDate TEXT,
      Amount REAL NOT NULL,
      PaymentMethod TEXT NOT NULL,
      FOREIGN KEY(OrderID) REFERENCES Orders(OrderID)
    )`);

    await runQuery(`CREATE TABLE Reviews (
      ReviewID INTEGER PRIMARY KEY AUTOINCREMENT,
      CustomerID INTEGER,
      ProductID INTEGER,
      Rating INTEGER CHECK(Rating >= 1 AND Rating <= 5),
      Comment TEXT,
      ReviewDate TEXT,
      FOREIGN KEY(CustomerID) REFERENCES Customers(CustomerID),
      FOREIGN KEY(ProductID) REFERENCES Products(ProductID)
    )`);

    await runQuery(`CREATE TABLE Inventory (
      InventoryID INTEGER PRIMARY KEY AUTOINCREMENT,
      ProductID INTEGER,
      StockLevel INTEGER NOT NULL,
      ReorderPoint INTEGER NOT NULL,
      LastStocked TEXT,
      FOREIGN KEY(ProductID) REFERENCES Products(ProductID)
    )`);

    // Insert Categories
    const categories = [
      ['Electronics', 'Gadgets, devices, laptops, and accessories'],
      ['Home Appliances', 'Kitchenware, vacuums, coffee machines'],
      ['Apparel', 'Clothing, footwear, and fashion accessories'],
      ['Books', 'Fiction, science, biography, and learning material'],
      ['Sports & Outdoors', 'Fitness gear, outdoor tools, activewear']
    ];
    for (const c of categories) {
      await runQuery('INSERT INTO Categories (CategoryName, Description) VALUES (?, ?)', c);
    }

    // Insert Suppliers
    const suppliers = [
      ['TechCorp Global', 'Alice Smith', 'USA'],
      ['EcoAppliance Ind', 'Dieter Mueller', 'Germany'],
      ['StyleHouse Clothes', 'Sarah Jenkins', 'UK'],
      ['Global Publishing', 'Kenji Sato', 'Japan'],
      ['ActiveLife Gear', 'Carlos Ruiz', 'Spain']
    ];
    for (const s of suppliers) {
      await runQuery('INSERT INTO Suppliers (SupplierName, ContactName, Country) VALUES (?, ?, ?)', s);
    }

    // Insert Products
    const products = [
      ['Laptop Pro 15', 1, 1, 1299.99, 'High performance laptop for developers'],
      ['Wireless Mouse', 1, 1, 49.99, 'Ergonomic wireless mouse with DPI control'],
      ['Mechanical Keyboard', 1, 1, 99.99, 'RGB tactile switches keyboard'],
      ['Smart TV 4K 55"', 1, 1, 449.99, 'Vibrant display smart TV with HDR'],
      ['Coffee Maker Deluxe', 2, 2, 79.99, '12-cup programmable coffee brewer'],
      ['Air Fryer XL', 2, 2, 119.99, 'Healthy cooking digital air fryer'],
      ['Running Shoes Bounce', 3, 5, 89.99, 'Comfortable cushioned running shoes'],
      ['Cotton Comfort T-Shirt', 3, 3, 19.99, '100% organic cotton classic fit'],
      ['Yoga Mat Non-Slip', 5, 5, 29.99, 'High-density padding exercise mat'],
      ['Science Fiction Novel', 4, 4, 14.99, 'Bestselling space opera novel'],
      ['Noise Cancelling Headphones', 1, 1, 199.99, 'Over-ear active noise cancelling headphones'],
      ['Robot Vacuum Cleaner', 2, 2, 249.99, 'Smart mapping self-charging robot vacuum']
    ];
    for (const p of products) {
      await runQuery('INSERT INTO Products (ProductName, CategoryID, SupplierID, Price, Description) VALUES (?, ?, ?, ?, ?)', p);
    }

    // Insert Customers
    const customers = [
      ['Robert', 'Smith', 'robert.smith@gmail.com', 'USA', '2026-01-10'],
      ['Jane', 'Smith', 'jane.smith@yahoo.com', 'Canada', '2026-02-15'],
      ['Michael', 'Johnson', 'mjohnson@hotmail.com', 'USA', '2026-03-01'],
      ['Emily', 'Brown', 'emily.b@outlook.com', 'UK', '2026-03-12'],
      ['David', 'Lee', 'dlee@gmail.com', 'Australia', '2026-04-05'],
      ['Sofia', 'Garcia', 'sgarcia@gmail.com', 'Spain', '2026-04-20'],
      ['Lucas', 'Martin', 'lmartin@free.fr', 'France', '2026-05-02'],
      ['Anna', 'Kovalenko', 'anna.k@gmail.com', 'Ukraine', '2026-05-18'],
      ['Alex', 'Tan', 'alextan@yahoo.sg', 'Singapore', '2026-06-01'],
      ['Carlos', 'Silva', 'csilva@outlook.com.br', 'Brazil', '2026-06-10']
    ];
    for (const c of customers) {
      await runQuery('INSERT INTO Customers (FirstName, LastName, Email, Country, RegistrationDate) VALUES (?, ?, ?, ?, ?)', c);
    }

    // Insert Orders, OrderItems, Payments
    const orders = [
      { customerId: 1, date: '2026-01-15', status: 'Completed', items: [{ prodId: 1, qty: 1, price: 1299.99 }, { prodId: 2, qty: 1, price: 49.99 }], method: 'Credit Card' },
      { customerId: 2, date: '2026-02-18', status: 'Completed', items: [{ prodId: 5, qty: 1, price: 79.99 }, { prodId: 8, qty: 2, price: 19.99 }], method: 'PayPal' },
      { customerId: 3, date: '2026-03-05', status: 'Completed', items: [{ prodId: 3, qty: 1, price: 99.99 }, { prodId: 9, qty: 1, price: 29.99 }], method: 'Credit Card' },
      { customerId: 4, date: '2026-03-20', status: 'Completed', items: [{ prodId: 10, qty: 3, price: 14.99 }], method: 'PayPal' },
      { customerId: 1, date: '2026-04-02', status: 'Completed', items: [{ prodId: 11, qty: 1, price: 199.99 }], method: 'Credit Card' },
      { customerId: 5, date: '2026-04-10', status: 'Completed', items: [{ prodId: 4, qty: 1, price: 449.99 }], method: 'Bank Transfer' },
      { customerId: 6, date: '2026-04-25', status: 'Completed', items: [{ prodId: 6, qty: 1, price: 119.99 }, { prodId: 7, qty: 1, price: 89.99 }], method: 'Credit Card' },
      { customerId: 2, date: '2026-05-01', status: 'Processing', items: [{ prodId: 12, qty: 1, price: 249.99 }], method: 'PayPal' },
      { customerId: 7, date: '2026-05-05', status: 'Completed', items: [{ prodId: 2, qty: 2, price: 49.99 }, { prodId: 3, qty: 1, price: 99.99 }], method: 'Credit Card' },
      { customerId: 8, date: '2026-05-20', status: 'Shipped', items: [{ prodId: 1, qty: 1, price: 1299.99 }], method: 'Bank Transfer' },
      { customerId: 9, date: '2026-06-05', status: 'Completed', items: [{ prodId: 8, qty: 1, price: 19.99 }, { prodId: 9, qty: 1, price: 29.99 }, { prodId: 10, qty: 1, price: 14.99 }], method: 'Credit Card' },
      { customerId: 10, date: '2026-06-12', status: 'Completed', items: [{ prodId: 11, qty: 1, price: 199.99 }, { prodId: 2, qty: 1, price: 49.99 }], method: 'PayPal' },
      { customerId: 3, date: '2026-06-20', status: 'Completed', items: [{ prodId: 5, qty: 2, price: 79.99 }], method: 'Credit Card' },
      { customerId: 4, date: '2026-06-25', status: 'Processing', items: [{ prodId: 6, qty: 1, price: 119.99 }], method: 'PayPal' },
      { customerId: 6, date: '2026-06-26', status: 'Cancelled', items: [{ prodId: 12, qty: 1, price: 249.99 }], method: 'Credit Card' }
    ];

    for (let index = 0; index < orders.length; index++) {
      const o = orders[index];
      const total = o.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
      const orderId = index + 1;

      await runQuery('INSERT INTO Orders (OrderID, CustomerID, OrderDate, TotalAmount, Status) VALUES (?, ?, ?, ?, ?)',
        [orderId, o.customerId, o.date, total, o.status]);

      for (const item of o.items) {
        await runQuery('INSERT INTO OrderItems (OrderID, ProductID, Quantity, UnitPrice) VALUES (?, ?, ?, ?)',
          [orderId, item.prodId, item.qty, item.price]);
      }

      if (o.status !== 'Cancelled') {
        await runQuery('INSERT INTO Payments (OrderID, PaymentDate, Amount, PaymentMethod) VALUES (?, ?, ?, ?)',
          [orderId, o.date, total, o.method]);
      }
    }

    // Insert Reviews
    const reviews = [
      [1, 1, 5, 'Best laptop I have ever used. Performance is insane!', '2026-01-20'],
      [1, 2, 4, 'Very smooth scrolling and comfortable grip.', '2026-01-22'],
      [2, 5, 4, 'Brews great coffee, simple programming instructions.', '2026-02-25'],
      [3, 3, 5, 'Keys feel very solid and clicking is satisfying.', '2026-03-10'],
      [5, 4, 3, 'Average display quality, good smart features though.', '2026-04-15'],
      [6, 6, 5, 'Air fryer has changed how I cook. Fast and healthy.', '2026-05-01']
    ];
    for (const r of reviews) {
      await runQuery('INSERT INTO Reviews (CustomerID, ProductID, Rating, Comment, ReviewDate) VALUES (?, ?, ?, ?, ?)', r);
    }

    // Insert Inventory
    const inventories = [
      [1, 15, 5, '2026-06-01'],
      [2, 45, 15, '2026-06-15'],
      [3, 30, 10, '2026-06-10'],
      [4, 12, 3, '2026-05-20'],
      [5, 25, 8, '2026-06-25'],
      [6, 18, 5, '2026-06-20'],
      [7, 35, 12, '2026-06-18'],
      [8, 100, 30, '2026-06-05'],
      [9, 50, 15, '2026-06-22'],
      [10, 8, 2, '2026-05-15'],
      [11, 22, 5, '2026-06-24'],
      [12, 14, 4, '2026-06-26']
    ];
    for (const i of inventories) {
      await runQuery('INSERT INTO Inventory (ProductID, StockLevel, ReorderPoint, LastStocked) VALUES (?, ?, ?, ?)', i);
    }

    console.log('SQLite Sandbox database seeded successfully at:', dbPath);
  } catch (err) {
    console.error('Seed process failed:', err);
  } finally {
    db.close();
  }
}

seed();
