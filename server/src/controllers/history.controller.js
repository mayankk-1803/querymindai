const prisma = require('../database/db');

class HistoryController {
  static async getHistory(req, res) {
    const { connectionId } = req.query;

    try {
      const whereClause = { userId: req.user.id };

      if (connectionId) {
        if (connectionId === 'sandbox') {
          whereClause.connectionId = null;
          whereClause.dbType = 'sandbox';
        } else {
          whereClause.connectionId = connectionId;
        }
      }

      const history = await prisma.queryHistory.findMany({
        where: whereClause,
        orderBy: { timestamp: 'desc' },
        take: 100 // Cap at 100 recent queries
      });

      return res.status(200).json({ success: true, history });
    } catch (error) {
      console.error('Get history error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve query history.' });
    }
  }

  static async clearHistory(req, res) {
    try {
      await prisma.queryHistory.deleteMany({
        where: { userId: req.user.id }
      });
      return res.status(200).json({ success: true, message: 'Query history cleared successfully.' });
    } catch (error) {
      console.error('Clear history error:', error);
      return res.status(500).json({ success: false, error: 'Failed to clear query history.' });
    }
  }
}

module.exports = HistoryController;
