const express = require('express');
const AuthController = require('../controllers/auth.controller');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.get('/profile', authenticateToken, AuthController.getProfile);
router.put('/profile', authenticateToken, AuthController.updateProfile);
router.delete('/profile', authenticateToken, AuthController.deleteAccount);

module.exports = router;
