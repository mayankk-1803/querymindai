const express = require('express');
const SavedQueryController = require('../controllers/saved.controller');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', SavedQueryController.listSaved);
router.post('/', SavedQueryController.saveQuery);
router.put('/:id', SavedQueryController.updateSaved);
router.delete('/:id', SavedQueryController.deleteSaved);
router.get('/folders', SavedQueryController.getFolders);

module.exports = router;
