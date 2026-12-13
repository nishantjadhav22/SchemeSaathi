const { env } = require('../config/env');

const AUTH_COOKIE_NAME = 'schemesaathi_token';

const getCookieOptions = (rememberMe = false) => {
  const isProd = env.NODE_ENV === 'production';
  const baseOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };

  if (rememberMe) {
    // 7 days persistent cookie
    baseOptions.maxAge = 7 * 24 * 60 * 60 * 1000;
  } else {
    // 1 day session-scoped persistent or short-lived cookie
    baseOptions.maxAge = 24 * 60 * 60 * 1000;
  }

  return baseOptions;
};

const getClearCookieOptions = () => {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
};

module.exports = {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  getClearCookieOptions,
};
