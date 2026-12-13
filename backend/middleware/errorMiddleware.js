const { env } = require('../config/env');

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  if (err.message && err.message.startsWith('CORS policy:')) {
    return res.status(403).json({
      success: false,
      message: err.message,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message:
        field === 'email'
          ? 'An account with this email address already exists.'
          : `Duplicate value for ${field}.`,
      errors: {
        [field]:
          field === 'email'
            ? 'An account with this email address already exists.'
            : `Duplicate value for ${field}.`,
      },
    });
  }

  if (err.name === 'ValidationError') {
    const errors = {};
    for (const key of Object.keys(err.errors || {})) {
      errors[key] = err.errors[key].message;
    }
    const firstMsg = Object.values(errors)[0] || 'Validation error';
    return res.status(400).json({
      success: false,
      message: firstMsg,
      errors,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid data format provided.',
    });
  }

  const statusCode = err.statusCode || 500;
  if (env.NODE_ENV !== 'test') {
    console.error(`[Error ${statusCode}] ${req.method} ${req.originalUrl}: ${err.message}`);
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error. Please try again later.' : err.message,
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
