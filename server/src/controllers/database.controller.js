const prisma = require('../database/db');
const { encrypt, decrypt } = require('../utils/encrypt');
const SchemaScanner = require('../services/schema/schemaScanner');

class DatabaseController {
  static async listConnections(req, res) {
    try {
      const connections = await prisma.databaseConnection.findMany({
        where: { userId: req.user.id },
        select: {
          id: true,
          nickname: true,
          type: true,
          host: true,
          port: true,
          database: true,
          username: true,
          ssl: true,
          createdAt: true
        }
      });
      return res.status(200).json({ success: true, connections });
    } catch (error) {
      console.error('List connections error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve database connections.' });
    }
  }

  static async testConnection(req, res) {
    const { type, host, port, database, username, password, ssl } = req.body;

    if (!type || !host || !port || !database || !username) {
      return res.status(400).json({ success: false, error: 'Missing connection fields.' });
    }

    try {
      // Connect and run scanner to verify
      const schema = await SchemaScanner.scan({
        type,
        host,
        port: parseInt(port),
        database,
        username,
        password,
        ssl: !!ssl
      });

      return res.status(200).json({
        success: true,
        message: 'Connection successful. Schema verified.',
        tableCount: schema.tables.length
      });
    } catch (error) {
      console.error('Test connection error:', error);
      return res.status(400).json({ success: false, error: `Connection failed: ${error.message}` });
    }
  }

  static async createConnection(req, res) {
    const { nickname, type, host, port, database, username, password, ssl } = req.body;

    if (!nickname || !type || !host || !port || !database || !username || !password) {
      return res.status(400).json({ success: false, error: 'All connection fields are required.' });
    }

    try {
      // 1. Verify connection first
      let schema;
      try {
        schema = await SchemaScanner.scan({
          type,
          host,
          port: parseInt(port),
          database,
          username,
          password,
          ssl: !!ssl
        });
      } catch (err) {
        return res.status(400).json({ success: false, error: `Connection test failed: ${err.message}` });
      }

      // 2. Encrypt password
      const encryptedPassword = encrypt(password);

      // 3. Save connection and schema snapshot
      const connection = await prisma.databaseConnection.create({
        data: {
          userId: req.user.id,
          nickname,
          type,
          host,
          port: parseInt(port),
          database,
          username,
          password: encryptedPassword,
          ssl: !!ssl
        }
      });

      await prisma.schemaSnapshot.create({
        data: {
          connectionId: connection.id,
          schemaJson: JSON.stringify(schema)
        }
      });

      return res.status(201).json({
        success: true,
        message: 'Connection created and schema scanned successfully.',
        connection: {
          id: connection.id,
          nickname: connection.nickname,
          type: connection.type,
          host: connection.host
        }
      });
    } catch (error) {
      console.error('Create connection error:', error);
      return res.status(500).json({ success: false, error: 'Failed to save database connection.' });
    }
  }

  static async refreshSchema(req, res) {
    const { id } = req.params;

    try {
      const conn = await prisma.databaseConnection.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!conn) {
        return res.status(404).json({ success: false, error: 'Connection not found.' });
      }

      const decryptedPassword = decrypt(conn.password);

      const schema = await SchemaScanner.scan({
        type: conn.type,
        host: conn.host,
        port: conn.port,
        database: conn.database,
        username: conn.username,
        password: decryptedPassword,
        ssl: conn.ssl
      });

      // Update snapshot or create if missing
      const snapshot = await prisma.schemaSnapshot.findFirst({ where: { connectionId: id } });
      
      if (snapshot) {
        await prisma.schemaSnapshot.update({
          where: { id: snapshot.id },
          data: { schemaJson: JSON.stringify(schema) }
        });
      } else {
        await prisma.schemaSnapshot.create({
          data: { connectionId: id, schemaJson: JSON.stringify(schema) }
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Schema snapshot refreshed successfully.',
        schema
      });
    } catch (error) {
      console.error('Refresh schema error:', error);
      return res.status(500).json({ success: false, error: `Schema refresh failed: ${error.message}` });
    }
  }

  static async getSchema(req, res) {
    const { id } = req.params; // "sandbox" or connection GUID

    try {
      if (id === 'sandbox') {
        const schema = await SchemaScanner.scan({ type: 'sandbox' });
        return res.status(200).json({ success: true, schema });
      }

      const conn = await prisma.databaseConnection.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!conn) {
        return res.status(404).json({ success: false, error: 'Connection not found.' });
      }

      const snapshot = await prisma.schemaSnapshot.findFirst({
        where: { connectionId: id }
      });

      if (!snapshot) {
        // Fallback scan
        const decryptedPassword = decrypt(conn.password);
        const schema = await SchemaScanner.scan({
          type: conn.type,
          host: conn.host,
          port: conn.port,
          database: conn.database,
          username: conn.username,
          password: decryptedPassword,
          ssl: conn.ssl
        });

        await prisma.schemaSnapshot.create({
          data: { connectionId: id, schemaJson: JSON.stringify(schema) }
        });

        return res.status(200).json({ success: true, schema });
      }

      return res.status(200).json({ success: true, schema: JSON.parse(snapshot.schemaJson) });
    } catch (error) {
      console.error('Get schema error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve schema snapshot.' });
    }
  }

  static async deleteConnection(req, res) {
    const { id } = req.params;

    try {
      const conn = await prisma.databaseConnection.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!conn) {
        return res.status(404).json({ success: false, error: 'Connection not found.' });
      }

      await prisma.databaseConnection.delete({ where: { id } });

      return res.status(200).json({ success: true, message: 'Connection deleted successfully.' });
    } catch (error) {
      console.error('Delete connection error:', error);
      return res.status(500).json({ success: false, error: 'Failed to delete database connection.' });
    }
  }
}

module.exports = DatabaseController;
