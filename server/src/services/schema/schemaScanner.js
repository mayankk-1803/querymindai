const { Client } = require('pg');
const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class SchemaScanner {
  /**
   * Scans a PostgreSQL database
   */
  static async scanPostgres(config) {
    const client = new Client({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.username,
      password: config.password,
      ssl: config.ssl ? { rejectUnauthorized: false } : false,
      connectionTimeoutMillis: 5000
    });

    await client.connect();

    try {
      // 1. Get all tables & views
      const tablesRes = await client.query(`
        SELECT table_name, table_type 
        FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_type IN ('BASE TABLE', 'VIEW')
      `);

      const tablesList = tablesRes.rows;
      const schema = { tables: [] };

      for (const t of tablesList) {
        const tableName = t.table_name;
        
        // Get columns
        const colsRes = await client.query(`
          SELECT 
            c.column_name, 
            c.data_type, 
            c.is_nullable, 
            c.column_default,
            CASE WHEN tc.constraint_type = 'PRIMARY KEY' THEN true ELSE false END as is_pk
          FROM information_schema.columns c
          LEFT JOIN information_schema.key_column_usage kcu 
            ON c.table_name = kcu.table_name 
            AND c.column_name = kcu.column_name 
            AND c.table_schema = kcu.table_schema
          LEFT JOIN information_schema.table_constraints tc 
            ON kcu.constraint_name = tc.constraint_name 
            AND tc.table_schema = c.table_schema 
            AND tc.constraint_type = 'PRIMARY KEY'
          WHERE c.table_schema = 'public' AND c.table_name = $1
          ORDER BY c.ordinal_position
        `, [tableName]);

        const columns = colsRes.rows.map(col => ({
          name: col.column_name,
          type: col.data_type.toUpperCase(),
          isPrimaryKey: col.is_pk,
          isNullable: col.is_nullable === 'YES',
          defaultValue: col.column_default
        }));

        // Get foreign keys
        const fkRes = await client.query(`
          SELECT
            kcu.column_name, 
            ccu.table_name AS foreign_table_name,
            ccu.column_name AS foreign_column_name
          FROM 
            information_schema.table_constraints AS tc 
            JOIN information_schema.key_column_usage AS kcu
              ON tc.constraint_name = kcu.constraint_name
              AND tc.table_schema = kcu.table_schema
            JOIN information_schema.constraint_column_usage AS ccu
              ON ccu.constraint_name = tc.constraint_name
              AND ccu.table_schema = tc.table_schema
          WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public' AND tc.table_name = $1
        `, [tableName]);

        const foreignKeys = fkRes.rows.map(fk => ({
          column: fk.column_name,
          referencedTable: fk.foreign_table_name,
          referencedColumn: fk.foreign_column_name
        }));

        // Get indexes
        const idxRes = await client.query(`
          SELECT
            i.relname as index_name,
            a.attname as column_name,
            ix.indisunique as is_unique
          FROM
            pg_class t,
            pg_class i,
            pg_index ix,
            pg_attribute a
          WHERE
            t.oid = ix.indrelid
            AND i.oid = ix.indexrelid
            AND a.attrelid = t.oid
            AND a.attnum = ANY(ix.indkey)
            AND t.relkind = 'r'
            AND t.relname = $1
          ORDER BY i.relname
        `, [tableName]);

        // Group index columns
        const indexMap = {};
        idxRes.rows.forEach(row => {
          if (!indexMap[row.index_name]) {
            indexMap[row.index_name] = {
              name: row.index_name,
              columns: [],
              unique: row.is_unique
            };
          }
          indexMap[row.index_name].columns.push(row.column_name);
        });

        const indexes = Object.values(indexMap);

        // Get table stats (approximate row count)
        const statsRes = await client.query(`
          SELECT n_live_tup as row_count 
          FROM pg_stat_user_tables 
          WHERE relname = $1
        `, [tableName]);
        
        const rowCount = statsRes.rows[0] ? parseInt(statsRes.rows[0].row_count) : 0;

        schema.tables.push({
          name: tableName,
          type: t.table_type === 'VIEW' ? 'view' : 'table',
          rowCount,
          columns,
          foreignKeys,
          indexes
        });
      }

      return schema;
    } finally {
      await client.end();
    }
  }

  /**
   * Scans a MySQL database
   */
  static async scanMysql(config) {
    const connection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.username,
      password: config.password,
      ssl: config.ssl ? { rejectUnauthorized: false } : null,
      connectTimeout: 5000
    });

    try {
      // 1. Get tables
      const [tablesList] = await connection.query(`
        SELECT TABLE_NAME, TABLE_TYPE 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_SCHEMA = ?
      `, [config.database]);

      const schema = { tables: [] };

      for (const t of tablesList) {
        const tableName = t.TABLE_NAME;

        // Get columns
        const [columnsList] = await connection.query(`
          SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_KEY
          FROM INFORMATION_SCHEMA.COLUMNS
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
          ORDER BY ORDINAL_POSITION
        `, [config.database, tableName]);

        const columns = columnsList.map(col => ({
          name: col.COLUMN_NAME,
          type: col.DATA_TYPE.toUpperCase(),
          isPrimaryKey: col.COLUMN_KEY === 'PRI',
          isNullable: col.IS_NULLABLE === 'YES',
          defaultValue: col.COLUMN_DEFAULT
        }));

        // Get foreign keys
        const [fkList] = await connection.query(`
          SELECT COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
          FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND REFERENCED_TABLE_NAME IS NOT NULL
        `, [config.database, tableName]);

        const foreignKeys = fkList.map(fk => ({
          column: fk.COLUMN_NAME,
          referencedTable: fk.REFERENCED_TABLE_NAME,
          referencedColumn: fk.REFERENCED_COLUMN_NAME
        }));

        // Get indexes
        const [idxList] = await connection.query(`
          SELECT INDEX_NAME, COLUMN_NAME, NON_UNIQUE
          FROM INFORMATION_SCHEMA.STATISTICS
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        `, [config.database, tableName]);

        const indexMap = {};
        idxList.forEach(row => {
          if (!indexMap[row.INDEX_NAME]) {
            indexMap[row.INDEX_NAME] = {
              name: row.INDEX_NAME,
              columns: [],
              unique: row.NON_UNIQUE === 0
            };
          }
          indexMap[row.INDEX_NAME].columns.push(row.COLUMN_NAME);
        });

        const indexes = Object.values(indexMap);

        // Get row count
        const [statsList] = await connection.query(`
          SELECT TABLE_ROWS as row_count 
          FROM INFORMATION_SCHEMA.TABLES 
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
        `, [config.database, tableName]);

        const rowCount = statsList[0] ? parseInt(statsList[0].row_count) : 0;

        schema.tables.push({
          name: tableName,
          type: t.TABLE_TYPE === 'VIEW' ? 'view' : 'table',
          rowCount,
          columns,
          foreignKeys,
          indexes
        });
      }

      return schema;
    } finally {
      await connection.end();
    }
  }

  /**
   * Scans the SQLite Sandbox database
   */
  static scanSandbox() {
    return new Promise((resolve, reject) => {
      const dbPath = path.join(__dirname, '../../../data/sandbox.db');
      const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
        if (err) return reject(new Error(`Failed to open sandbox database: ${err.message}`));
      });

      db.serialize(async () => {
        try {
          const tables = await new Promise((res, rej) => {
            db.all("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'", (err, rows) => {
              if (err) rej(err);
              else res(rows.map(r => r.name));
            });
          });

          const schema = { tables: [] };

          for (const tableName of tables) {
            // Get columns info
            const colRows = await new Promise((res, rej) => {
              db.all(`PRAGMA table_info(${tableName})`, (err, rows) => {
                if (err) rej(err);
                else res(rows);
              });
            });

            const columns = colRows.map(c => ({
              name: c.name,
              type: c.type.toUpperCase(),
              isPrimaryKey: c.pk > 0,
              isNullable: c.notnull === 0,
              defaultValue: c.dflt_value
            }));

            // Get foreign keys info
            const fkRows = await new Promise((res, rej) => {
              db.all(`PRAGMA foreign_key_list(${tableName})`, (err, rows) => {
                if (err) rej(err);
                else res(rows);
              });
            });

            const foreignKeys = fkRows.map(fk => ({
              column: fk.from,
              referencedTable: fk.table,
              referencedColumn: fk.to
            }));

            // Get indexes
            const idxRows = await new Promise((res, rej) => {
              db.all(`PRAGMA index_list(${tableName})`, (err, rows) => {
                if (err) rej(err);
                else res(rows);
              });
            });

            const indexes = [];
            for (const idx of idxRows) {
              const idxInfo = await new Promise((res, rej) => {
                db.all(`PRAGMA index_info(${idx.name})`, (err, rows) => {
                  if (err) rej(err);
                  else res(rows);
                });
              });

              indexes.push({
                name: idx.name,
                columns: idxInfo.map(info => info.name),
                unique: idx.unique === 1
              });
            }

            // Get table count
            const rowCount = await new Promise((res, rej) => {
              db.get(`SELECT COUNT(*) as cnt FROM ${tableName}`, (err, row) => {
                if (err) rej(err);
                else res(row ? row.cnt : 0);
              });
            });

            schema.tables.push({
              name: tableName,
              type: 'table',
              rowCount,
              columns,
              foreignKeys,
              indexes
            });
          }

          db.close();
          resolve(schema);
        } catch (err) {
          db.close();
          reject(err);
        }
      });
    });
  }

  /**
   * Generic router to scan a database based on type
   */
  static async scan(config) {
    if (config.type === 'postgres') {
      return await this.scanPostgres(config);
    } else if (config.type === 'mysql') {
      return await this.scanMysql(config);
    } else if (config.type === 'sandbox') {
      return await this.scanSandbox();
    } else {
      throw new Error(`Unsupported database type for scanning: ${config.type}`);
    }
  }
}

module.exports = SchemaScanner;
