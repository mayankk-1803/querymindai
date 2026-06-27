const express = require('express');
const DatabaseController = require('../controllers/database.controller');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', DatabaseController.listConnections);
router.post('/test', DatabaseController.testConnection);
router.post('/', DatabaseController.createConnection);
router.get('/:id/schema', DatabaseController.getSchema);
router.post('/:id/schema/refresh', DatabaseController.refreshSchema);
router.delete('/:id', DatabaseController.deleteConnection);

module.exports = router;
