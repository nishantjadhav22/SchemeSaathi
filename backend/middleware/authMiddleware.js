const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const { env } = require('../config/env');
const { AUTH_COOKIE_NAME, getClearCookieOptions } = require('../utils/cookieOptions');

const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        code: 'NO_TOKEN',
        message: 'Authentication required. Please log in to continue.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (err) {
      res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());

      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          code: 'SESSION_EXPIRED',
          message: 'Your session has expired. Please log in again.',
        });
      }

      return res.status(401).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Invalid authentication session. Please log in again.',
      });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
      return res.status(401).json({
        success: false,
        code: 'USER_NOT_FOUND',
        message: 'Account associated with this session no longer exists.',
      });
    }

    req.user = user;
    req.userId = String(user._id);
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
