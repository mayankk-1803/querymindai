const prisma = require('../database/db');

class DashboardController {
  static async listDashboards(req, res) {
    try {
      const dashboards = await prisma.dashboard.findMany({
        where: { userId: req.user.id },
        orderBy: { updatedAt: 'desc' }
      });
      
      const formatted = dashboards.map(d => ({
        id: d.id,
        name: d.name,
        widgets: JSON.parse(d.layoutJson),
        createdAt: d.createdAt,
        updatedAt: d.updatedAt
      }));

      return res.status(200).json({ success: true, dashboards: formatted });
    } catch (error) {
      console.error('List dashboards error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve dashboards.' });
    }
  }

  static async getDashboard(req, res) {
    const { id } = req.params;

    try {
      const dashboard = await prisma.dashboard.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!dashboard) {
        return res.status(404).json({ success: false, error: 'Dashboard not found.' });
      }

      return res.status(200).json({
        success: true,
        dashboard: {
          id: dashboard.id,
          name: dashboard.name,
          widgets: JSON.parse(dashboard.layoutJson),
          createdAt: dashboard.createdAt,
          updatedAt: dashboard.updatedAt
        }
      });
    } catch (error) {
      console.error('Get dashboard error:', error);
      return res.status(500).json({ success: false, error: 'Failed to retrieve dashboard.' });
    }
  }

  static async createDashboard(req, res) {
    const { name, widgets } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Dashboard name is required.' });
    }

    try {
      const dashboard = await prisma.dashboard.create({
        data: {
          userId: req.user.id,
          name,
          layoutJson: JSON.stringify(widgets || [])
        }
      });

      return res.status(201).json({
        success: true,
        dashboard: {
          id: dashboard.id,
          name: dashboard.name,
          widgets: JSON.parse(dashboard.layoutJson)
        }
      });
    } catch (error) {
      console.error('Create dashboard error:', error);
      return res.status(500).json({ success: false, error: 'Failed to create dashboard.' });
    }
  }

  static async updateDashboard(req, res) {
    const { id } = req.params;
    const { name, widgets } = req.body;

    try {
      const existing = await prisma.dashboard.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!existing) {
        return res.status(404).json({ success: false, error: 'Dashboard not found.' });
      }

      const updateData = {};
      if (name) updateData.name = name;
      if (widgets) updateData.layoutJson = JSON.stringify(widgets);

      const dashboard = await prisma.dashboard.update({
        where: { id },
        data: updateData
      });

      return res.status(200).json({
        success: true,
        dashboard: {
          id: dashboard.id,
          name: dashboard.name,
          widgets: JSON.parse(dashboard.layoutJson)
        }
      });
    } catch (error) {
      console.error('Update dashboard error:', error);
      return res.status(500).json({ success: false, error: 'Failed to update dashboard.' });
    }
  }

  static async deleteDashboard(req, res) {
    const { id } = req.params;

    try {
      const existing = await prisma.dashboard.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!existing) {
        return res.status(404).json({ success: false, error: 'Dashboard not found.' });
      }

      await prisma.dashboard.delete({ where: { id } });

      return res.status(200).json({ success: true, message: 'Dashboard deleted successfully.' });
    } catch (error) {
      console.error('Delete dashboard error:', error);
      return res.status(500).json({ success: false, error: 'Failed to delete dashboard.' });
    }
  }
}

module.exports = DashboardController;
