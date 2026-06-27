const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

dotenv.config();

const authRoutes = require('./routes/auth.routes');
const databaseRoutes = require('./routes/database.routes');
const queryRoutes = require('./routes/query.routes');
const savedRoutes = require('./routes/saved.routes');
const historyRoutes = require('./routes/history.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with secure restrictions
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5000',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5000'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    
    const isAllowed = allowedOrigins.includes(origin) || 
                      origin.startsWith('http://localhost:') || 
                      origin.startsWith('http://127.0.0.1:') ||
                      origin.endsWith('.vercel.app') ||
                      (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL);
                      
    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false
}));

// Express middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets if necessary
app.use('/static', express.static(path.join(__dirname, '../data')));

// Ensure Data Directory and Sandbox DB Exist
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const sandboxDbPath = path.join(dataDir, 'sandbox.db');
if (!fs.existsSync(sandboxDbPath)) {
  console.log('Sandbox database not found. Seeding initial e-commerce data...');
  try {
    const seedScript = require('./services/database/seedSandbox');
    // The script seeds the DB upon requiring/running
  } catch (err) {
    console.error('Failed to automatically seed Sandbox database:', err);
  }
}

// In SQLite development, check if metadata DB is initialized
const metadataDbPath = path.join(__dirname, '../prisma/dev.db');
// If database is sqlite and dev.db doesn't exist, we can output a message
if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('file:') && !fs.existsSync(metadataDbPath)) {
  console.log('Metadata SQLite database does not exist. Please run: npm run prisma:migrate');
}

// API Routes mapping
app.use('/api/auth', authRoutes);
app.use('/api/databases', databaseRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/dashboards', dashboardRoutes);

// General health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

// 404 Route Handler for unmatched API paths
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

// Standard Error Handler
app.use((err, req, res, next) => {
  console.error('Express Error Handler:', err.stack);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error occurred.'
  });
});

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`  QueryMind AI Backend listening on port ${PORT}`);
  console.log(`  Health status available at /health`);
  console.log(`===============================================`);
});

module.exports = app;
