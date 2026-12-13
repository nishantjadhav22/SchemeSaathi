const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

const generateToken = (userId, rememberMe = false) => {
  const expiresIn = rememberMe ? env.JWT_REMEMBER_EXPIRES_IN : env.JWT_EXPIRES_IN;
  return jwt.sign({ userId: String(userId), rememberMe: Boolean(rememberMe) }, env.JWT_SECRET, {
    expiresIn,
  });
};

module.exports = generateToken;
