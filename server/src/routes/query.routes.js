const express = require('express');
const QueryController = require('../controllers/query.controller');
const authenticateToken = require('../middleware/auth');
const SQLValidator = require('../middleware/sqlValidator');

const router = express.Router();

router.use(authenticateToken);

router.post('/generate', QueryController.generateQuery);
router.post('/execute', SQLValidator.middleware, QueryController.executeQuery);
router.post('/explain', QueryController.explainQuery);
router.post('/optimize', QueryController.optimizeQuery);
router.post('/generate-dashboard', QueryController.generateDashboard);

// Chat sessions endpoints
router.get('/sessions', QueryController.getSessions);
router.get('/sessions/:sessionId/messages', QueryController.getMessages);
router.delete('/sessions/:sessionId', QueryController.deleteSession);

module.exports = router;
