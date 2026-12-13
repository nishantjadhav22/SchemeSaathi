const rateLimit = require('express-rate-limit');

const createApiLimiter = (maxRequests = 300) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      code: 'RATE_LIMITED',
      message: 'Too many requests from this IP. Please try again later.',
    },
  });

const createAuthLimiter = (maxAttempts = 50) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxAttempts,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      code: 'AUTH_RATE_LIMITED',
      message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
    },
  });

module.exports = {
  createApiLimiter,
  createAuthLimiter,
};
