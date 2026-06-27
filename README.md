# QueryMind AI - AI Database Copilot

Talk to your database using natural language. QueryMind AI allows you to connect PostgreSQL or MySQL databases, scan schemas, generate and run secure read-only SQL, visualize aggregate queries with charts, design dashboards, and extract business insights.

---

## Key Features

1. **AI Natural Language Querying**: Translate standard text prompts directly into optimized SQL using a customized system prompt on Groq API's `llama-3.3-70b-versatile`.
2. **Context-Aware Memory**: Continue conversations naturally; the AI remembers previous query patterns and constraints.
3. **Seeded Sandbox Database**: Instantly query a fully-populated SQLite e-commerce sandbox database on launch, without configuring external credentials.
4. **AST SQL Parser Validation**: Our secure AST-based validation pipeline intercepts queries and allows ONLY safe read-only operations (`SELECT`, `SHOW`, `DESCRIBE`, `EXPLAIN`, `WITH`), rejecting modifications (`DELETE`, `DROP`, `UPDATE`, `INSERT`, etc.).
5. **Interactive Monaco Workbench**: Write and format queries inside a Monaco Editor workspace, featuring resizable data grids, sorting, filtering, and export capability (CSV/JSON).
6. **Automatic ECharts Visualizations**: Dynamic charting automatically plots data series into Bar, Line, Pie, or Area charts.
7. **Custom Dashboards Builder**: AI-generated dashboard grids that can be saved, dragged, and pinned to your analytics board.

---

## Tech Stack

* **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Monaco Editor, Apache ECharts, TanStack Query, React Router
* **Backend**: Node.js, Express.js, Prisma ORM, pg (PostgreSQL), mysql2 (MySQL), sqlite3 (SQLite sandbox)
* **AI Integration**: Groq API (`llama-3.3-70b-versatile`) via decoupled AI Provider classes
* **Authentication**: JWT, bcryptjs

---

## Directory Structure

```text
QueryMindAI/
├── client/          # Vite React Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── index.css
├── server/          # Node Express Backend
│   ├── prisma/      # Schema migrations
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── services/
└── README.md
```

---

## Getting Started

### 1. Pre-requisites
- **Node.js** (v18 or higher recommended)
- **NPM** (v9 or higher)
- **Groq API Key** (obtainable from [Groq Console](https://console.groq.com/))

### 2. Backend Setup
1. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file matching the template:
   ```env
   PORT=5000
   DATABASE_URL="file:../prisma/dev.db"
   JWT_SECRET="your-jwt-secret-key"
   ENCRYPTION_KEY="your-aes-salt-key"
   GROQ_API_KEY="your-groq-api-key"
   ```
4. Synchronize the Prisma metadata schema and seed the Sandbox DB:
   ```bash
   npx prisma db push
   node src/services/database/seedSandbox.js
   ```
5. Start the server:
   ```bash
   npm start
   ```

### 3. Frontend Setup
1. Navigate to the `client/` directory:
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at `http://localhost:5173/` (or the port specified by Vite).
