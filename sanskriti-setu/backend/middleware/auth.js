const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies the JWT and reads the active role from the account so that
// switching roles immediately invalidates the permissions in old tokens.
async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('role');
    if (!user) return res.status(401).json({ message: 'Not authorized, account not found' });
    req.user = { ...decoded, role: user.role };
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
    }
    next(err);
  }
}

// Restricts a route to one or more roles, e.g. requireRole('hotel_owner')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to do this' });
    }
    next();
  };
}

module.exports = { protect, requireRole };
