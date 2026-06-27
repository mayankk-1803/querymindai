const prisma = require('../database/db');

class SavedQueryController {
  static async listSaved(req, res) {
    const { folder, search, tag } = req.query;

    try {
      const whereClause = { userId: req.user.id };

      if (folder) {
        whereClause.folder = folder;
      }
      if (search) {
        whereClause.OR = [
          { name: { contains: search } },
          { sql: { contains: search } },
          { description: { contains: search } }
        ];
      }
      if (tag) {
        whereClause.tags = { contains: tag };
      }

      const queries = await prisma.savedQuery.findMany({
        where: whereClause,
        orderBy: { updatedAt: 'desc' }
      });

      return res.status(200).json({ success: true, queries });
    } catch (error) {
      console.error('List saved queries error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve saved queries.' });
    }
  }

  static async saveQuery(req, res) {
    const { name, sql, description, folder, tags, isFavorite, connectionId } = req.body;

    if (!name || !sql) {
      return res.status(400).json({ success: false, error: 'Name and SQL query are required.' });
    }

    try {
      const query = await prisma.savedQuery.create({
        data: {
          userId: req.user.id,
          connectionId: (connectionId === 'sandbox' || !connectionId) ? null : connectionId,
          name,
          sql,
          description,
          folder: folder || 'General',
          tags: Array.isArray(tags) ? tags.join(',') : (tags || ''),
          isFavorite: !!isFavorite
        }
      });

      return res.status(201).json({ success: true, query });
    } catch (error) {
      console.error('Save query error:', error);
      return res.status(500).json({ success: false, error: 'Failed to save query.' });
    }
  }

  static async updateSaved(req, res) {
    const { id } = req.params;
    const { name, sql, description, folder, tags, isFavorite } = req.body;

    try {
      const existing = await prisma.savedQuery.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!existing) {
        return res.status(404).json({ success: false, error: 'Saved query not found.' });
      }

      const updateData = {};
      if (name) updateData.name = name;
      if (sql) updateData.sql = sql;
      if (description !== undefined) updateData.description = description;
      if (folder !== undefined) updateData.folder = folder;
      if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags.join(',') : tags;
      if (isFavorite !== undefined) updateData.isFavorite = !!isFavorite;

      const query = await prisma.savedQuery.update({
        where: { id },
        data: updateData
      });

      return res.status(200).json({ success: true, query });
    } catch (error) {
      console.error('Update saved query error:', error);
      return res.status(500).json({ success: false, error: 'Failed to update saved query.' });
    }
  }

  static async deleteSaved(req, res) {
    const { id } = req.params;

    try {
      const existing = await prisma.savedQuery.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!existing) {
        return res.status(404).json({ success: false, error: 'Saved query not found.' });
      }

      await prisma.savedQuery.delete({ where: { id } });

      return res.status(200).json({ success: true, message: 'Saved query deleted successfully.' });
    } catch (error) {
      console.error('Delete saved query error:', error);
      return res.status(500).json({ success: false, error: 'Failed to delete saved query.' });
    }
  }

  static async getFolders(req, res) {
    try {
      const folders = await prisma.savedQuery.findMany({
        where: { userId: req.user.id },
        select: { folder: true },
        distinct: ['folder']
      });
      const folderNames = folders.map(f => f.folder || 'General');
      // Add standard default if empty
      if (!folderNames.includes('General')) folderNames.push('General');

      return res.status(200).json({ success: true, folders: [...new Set(folderNames)] });
    } catch (error) {
      console.error('Get folders error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve folders list.' });
    }
  }
}

module.exports = SavedQueryController;
