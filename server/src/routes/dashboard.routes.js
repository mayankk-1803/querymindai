const express = require('express');
const DashboardController = require('../controllers/dashboard.controller');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', DashboardController.listDashboards);
router.get('/:id', DashboardController.getDashboard);
router.post('/', DashboardController.createDashboard);
router.put('/:id', DashboardController.updateDashboard);
router.delete('/:id', DashboardController.deleteDashboard);

module.exports = router;
