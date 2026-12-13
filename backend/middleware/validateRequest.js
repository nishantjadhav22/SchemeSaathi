const { validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = {};
  const details = [];

  for (const err of result.array({ onlyFirstError: true })) {
    const field = err.path || err.param || 'general';
    if (!errors[field]) {
      errors[field] = err.msg;
    }
    details.push({
      field,
      message: err.msg,
    });
  }

  return res.status(400).json({
    success: false,
    message: details[0]?.message || 'Validation failed',
    errors,
    details,
  });
};

module.exports = validateRequest;
