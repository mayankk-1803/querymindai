const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'querymind-jwt-secret-key-9876';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token is required.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Access token is invalid or expired.' });
    }
    req.user = user;
    next();
  });
}

module.exports = authenticateToken;
