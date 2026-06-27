const prisma = require('../database/db');
const { decrypt } = require('../utils/encrypt');
const AIProvider = require('../services/ai/AIProvider');
const PromptBuilder = require('../services/ai/PromptBuilder');
const SQLValidator = require('../middleware/sqlValidator');
const SQLExecutor = require('../services/sql/sqlExecutor');
const SchemaScanner = require('../services/schema/schemaScanner');

class QueryController {
  /**
   * Translates English prompt to structured SQL + insights
   */
  static async generateQuery(req, res) {
    const { prompt, connectionId, sessionId } = req.body;

    if (!prompt) {
      return res.status(400).json({ success: false, error: 'User prompt is required.' });
    }

    try {
      let dbType = 'sqlite';
      let schemaSnapshot = null;

      // 1. Fetch Connection & Schema
      if (connectionId && connectionId !== 'sandbox') {
        const conn = await prisma.databaseConnection.findFirst({
          where: { id: connectionId, userId: req.user.id }
        });
        if (!conn) {
          return res.status(404).json({ success: false, error: 'Database connection not found.' });
        }
        dbType = conn.type;

        const snapshot = await prisma.schemaSnapshot.findFirst({
          where: { connectionId }
        });
        if (snapshot) {
          schemaSnapshot = JSON.parse(snapshot.schemaJson);
        } else {
          // Live scan fallback
          const decryptedPassword = decrypt(conn.password);
          schemaSnapshot = await SchemaScanner.scan({
            type: conn.type,
            host: conn.host,
            port: conn.port,
            database: conn.database,
            username: conn.username,
            password: decryptedPassword,
            ssl: conn.ssl
          });
        }
      } else {
        // Sandbox database
        dbType = 'sqlite';
        schemaSnapshot = await SchemaScanner.scan({ type: 'sandbox' });
      }

      // 2. Manage Conversation Session and Memory
      let session = null;
      let historyMessages = [];

      if (sessionId) {
        session = await prisma.chatSession.findFirst({
          where: { id: sessionId, userId: req.user.id }
        });
      }

      if (!session) {
        // Create new session
        const title = prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt;
        session = await prisma.chatSession.create({
          data: {
            userId: req.user.id,
            connectionId: (connectionId === 'sandbox' || !connectionId) ? null : connectionId,
            title
          }
        });
      } else {
        // Retrieve last 6 messages for context memory
        const messages = await prisma.chatMessage.findMany({
          where: { sessionId: session.id },
          orderBy: { createdAt: 'desc' },
          take: 6
        });
        // Reverse to chronological order
        historyMessages = messages.reverse().map(m => ({
          role: m.role,
          content: m.content + (m.sqlJson ? `\nGenerated SQL: ${JSON.parse(m.sqlJson).sql}` : '')
        }));
      }

      // 3. Assemble prompt and call AI
      const systemPrompt = PromptBuilder.buildSQLSystemPrompt(dbType, schemaSnapshot);
      const messages = [
        ...historyMessages,
        { role: 'user', content: prompt }
      ];

      const aiResponse = await AIProvider.chat(messages, { systemPrompt });

      // Save message history in db
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'user',
          content: prompt
        }
      });

      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'assistant',
          content: aiResponse.explanation || 'SQL Generated',
          sqlJson: JSON.stringify(aiResponse)
        }
      });

      return res.status(200).json({
        success: true,
        sessionId: session.id,
        response: aiResponse
      });
    } catch (error) {
      console.error('SQL generation controller error:', error);
      return res.status(500).json({ success: false, error: `AI SQL generation failed: ${error.message}` });
    }
  }

  /**
   * Executes a safe SQL statement
   */
  static async executeQuery(req, res) {
    const { sql, connectionId, prompt } = req.body;

    if (!sql) {
      return res.status(400).json({ success: false, error: 'SQL query statement is required.' });
    }

    // 1. Perform safety check
    const check = SQLValidator.validate(sql);
    if (!check.valid) {
      return res.status(403).json({ success: false, securityError: true, error: check.error });
    }

    try {
      let executorConfig = { type: 'sandbox' };
      let dbType = 'sandbox';

      if (connectionId && connectionId !== 'sandbox') {
        const conn = await prisma.databaseConnection.findFirst({
          where: { id: connectionId, userId: req.user.id }
        });
        if (!conn) {
          return res.status(404).json({ success: false, error: 'Database connection not found.' });
        }
        
        const decryptedPassword = decrypt(conn.password);
        executorConfig = {
          type: conn.type,
          host: conn.host,
          port: conn.port,
          database: conn.database,
          username: conn.username,
          password: decryptedPassword,
          ssl: conn.ssl
        };
        dbType = conn.type;
      }

      // 2. Execute SQL
      const result = await SQLExecutor.execute(executorConfig, sql);

      // 3. Log into QueryHistory
      let chartType = 'table';
      if (sql.toUpperCase().includes('GROUP BY')) {
        chartType = 'bar';
      }

      await prisma.queryHistory.create({
        data: {
          userId: req.user.id,
          connectionId: (connectionId === 'sandbox' || !connectionId) ? null : connectionId,
          prompt: prompt || 'Manual query execution',
          sql,
          executionTime: result.executionTime,
          resultCount: result.count,
          dbType,
          chartType
        }
      });

      return res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error('Execute query controller error:', error);
      return res.status(400).json({ success: false, error: `Query execution error: ${error.message}` });
    }
  }

  /**
   * Explains an existing SQL query
   */
  static async explainQuery(req, res) {
    const { sql, connectionId } = req.body;

    if (!sql) {
      return res.status(400).json({ success: false, error: 'SQL query is required.' });
    }

    try {
      let dbType = 'sqlite';
      let schemaSnapshot = null;

      if (connectionId && connectionId !== 'sandbox') {
        const conn = await prisma.databaseConnection.findFirst({
          where: { id: connectionId, userId: req.user.id }
        });
        if (conn) {
          dbType = conn.type;
          const snapshot = await prisma.schemaSnapshot.findFirst({ where: { connectionId } });
          if (snapshot) schemaSnapshot = JSON.parse(snapshot.schemaJson);
        }
      } else {
        schemaSnapshot = await SchemaScanner.scan({ type: 'sandbox' });
      }

      const systemPrompt = PromptBuilder.buildExplainSystemPrompt(dbType, schemaSnapshot);
      const explanation = await AIProvider.generate(`Explain this SQL query:\n\n${sql}`, { systemPrompt });

      return res.status(200).json({ success: true, explanation });
    } catch (error) {
      console.error('Explain query controller error:', error);
      return res.status(500).json({ success: false, error: `Explanation failed: ${error.message}` });
    }
  }

  /**
   * Optimizes an existing SQL query
   */
  static async optimizeQuery(req, res) {
    const { sql, connectionId } = req.body;

    if (!sql) {
      return res.status(400).json({ success: false, error: 'SQL query is required.' });
    }

    try {
      let dbType = 'sqlite';
      let schemaSnapshot = null;

      if (connectionId && connectionId !== 'sandbox') {
        const conn = await prisma.databaseConnection.findFirst({
          where: { id: connectionId, userId: req.user.id }
        });
        if (conn) {
          dbType = conn.type;
          const snapshot = await prisma.schemaSnapshot.findFirst({ where: { connectionId } });
          if (snapshot) schemaSnapshot = JSON.parse(snapshot.schemaJson);
        }
      } else {
        schemaSnapshot = await SchemaScanner.scan({ type: 'sandbox' });
      }

      const systemPrompt = PromptBuilder.buildOptimizeSystemPrompt(dbType, schemaSnapshot);
      const optimization = await AIProvider.generate(`Optimize this SQL query:\n\n${sql}`, { systemPrompt });

      return res.status(200).json({ success: true, optimization });
    } catch (error) {
      console.error('Optimize query controller error:', error);
      return res.status(500).json({ success: false, error: `Optimization failed: ${error.message}` });
    }
  }

  /**
   * AI-generated visual analytics dashboards
   */
  static async generateDashboard(req, res) {
    const { prompt, connectionId } = req.body;

    if (!prompt) {
      return res.status(400).json({ success: false, error: 'Dashboard generation prompt is required.' });
    }

    try {
      let dbType = 'sqlite';
      let schemaSnapshot = null;

      if (connectionId && connectionId !== 'sandbox') {
        const conn = await prisma.databaseConnection.findFirst({
          where: { id: connectionId, userId: req.user.id }
        });
        if (conn) {
          dbType = conn.type;
          const snapshot = await prisma.schemaSnapshot.findFirst({ where: { connectionId } });
          if (snapshot) schemaSnapshot = JSON.parse(snapshot.schemaJson);
        }
      } else {
        schemaSnapshot = await SchemaScanner.scan({ type: 'sandbox' });
      }

      const systemPrompt = PromptBuilder.buildDashboardSystemPrompt(dbType, schemaSnapshot);
      const dashboardLayout = await AIProvider.generate(`Build dashboard configuration for: ${prompt}`, { systemPrompt });

      return res.status(200).json({ success: true, dashboard: dashboardLayout });
    } catch (error) {
      console.error('Dashboard generation controller error:', error);
      return res.status(500).json({ success: false, error: `Dashboard design failed: ${error.message}` });
    }
  }

  /**
   * Retrieves user chat sessions list
   */
  static async getSessions(req, res) {
    try {
      const sessions = await prisma.chatSession.findMany({
        where: { userId: req.user.id },
        orderBy: { updatedAt: 'desc' }
      });
      return res.status(200).json({ success: true, sessions });
    } catch (error) {
      console.error('Get sessions error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve sessions.' });
    }
  }

  /**
   * Retrieves messages in a session
   */
  static async getMessages(req, res) {
    const { sessionId } = req.params;

    try {
      const messages = await prisma.chatMessage.findMany({
        where: {
          sessionId,
          session: { userId: req.user.id }
        },
        orderBy: { createdAt: 'asc' }
      });
      
      const formatted = messages.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        sqlJson: m.sqlJson ? JSON.parse(m.sqlJson) : null,
        createdAt: m.createdAt
      }));

      return res.status(200).json({ success: true, messages: formatted });
    } catch (error) {
      console.error('Get messages error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve session messages.' });
    }
  }

  /**
   * Deletes a chat session
   */
  static async deleteSession(req, res) {
    const { sessionId } = req.params;

    try {
      const session = await prisma.chatSession.findFirst({
        where: { id: sessionId, userId: req.user.id }
      });

      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found.' });
      }

      await prisma.chatSession.delete({ where: { id: sessionId } });
      return res.status(200).json({ success: true, message: 'Session deleted successfully.' });
    } catch (error) {
      console.error('Delete session error:', error);
      return res.status(500).json({ success: false, error: 'Failed to delete session.' });
    }
  }
}

module.exports = QueryController;
