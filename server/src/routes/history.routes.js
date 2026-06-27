const express = require('express');
const HistoryController = require('../controllers/history.controller');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', HistoryController.getHistory);
router.delete('/', HistoryController.clearHistory);

module.exports = router;
