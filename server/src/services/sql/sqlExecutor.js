const { Client } = require('pg');
const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class SQLExecutor {
  /**
   * Executes a read-only query on PostgreSQL
   */
  static async executePostgres(config, sql) {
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
    
    const startTime = process.hrtime();
    try {
      const res = await client.query({
        text: sql,
        rowMode: 'array' // Return arrays to easily distinguish columns or standard object rows
      });
      const endTime = process.hrtime(startTime);
      const executionTimeMs = (endTime[0] * 1000) + (endTime[1] / 1000000);

      // Fetch standard rows to extract field objects
      const resObjects = await client.query(sql);

      return {
        rows: resObjects.rows,
        fields: res.fields.map(f => ({ name: f.name, dataTypeID: f.dataTypeID })),
        executionTime: executionTimeMs,
        count: resObjects.rows.length
      };
    } finally {
      await client.end();
    }
  }

  /**
   * Executes a read-only query on MySQL
   */
  static async executeMysql(config, sql) {
    const connection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.username,
      password: config.password,
      ssl: config.ssl ? { rejectUnauthorized: false } : null,
      connectTimeout: 5000
    });

    const startTime = process.hrtime();
    try {
      const [rows, fields] = await connection.query(sql);
      const endTime = process.hrtime(startTime);
      const executionTimeMs = (endTime[0] * 1000) + (endTime[1] / 1000000);

      const fieldNames = fields ? fields.map(f => ({ name: f.name, type: f.columnType })) : [];

      return {
        rows: Array.isArray(rows) ? rows : [rows],
        fields: fieldNames,
        executionTime: executionTimeMs,
        count: Array.isArray(rows) ? rows.length : 1
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Executes a read-only query on SQLite Sandbox database
   */
  static executeSandbox(sql) {
    return new Promise((resolve, reject) => {
      const dbPath = path.join(__dirname, '../../../data/sandbox.db');
      const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
        if (err) return reject(new Error(`Failed to open sandbox database: ${err.message}`));
      });

      const startTime = process.hrtime();
      db.all(sql, [], (err, rows) => {
        const endTime = process.hrtime(startTime);
        const executionTimeMs = (endTime[0] * 1000) + (endTime[1] / 1000000);
        db.close();

        if (err) {
          return reject(err);
        }

        // Generate columns/fields metadata from first row keys
        const fields = rows.length > 0 ? Object.keys(rows[0]).map(key => ({ name: key })) : [];

        resolve({
          rows,
          fields,
          executionTime: executionTimeMs,
          count: rows.length
        });
      });
    });
  }

  /**
   * Generic router to execute based on database type
   */
  static async execute(config, sql) {
    if (config.type === 'postgres') {
      return await this.executePostgres(config, sql);
    } else if (config.type === 'mysql') {
      return await this.executeMysql(config, sql);
    } else if (config.type === 'sandbox') {
      return await this.executeSandbox(sql);
    } else {
      throw new Error(`Unsupported database type for execution: ${config.type}`);
    }
  }
}

module.exports = SQLExecutor;
