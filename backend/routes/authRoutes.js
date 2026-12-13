const express = require('express');
const {
  register,
  login,
  logout,
  getMe,
  updateAccount,
} = require('../controllers/authController');
const {
  registerValidator,
  loginValidator,
  updateAccountValidator,
} = require('../validators/authValidators');
const validateRequest = require('../middleware/validateRequest');
const { protect } = require('../middleware/authMiddleware');

const createAuthRouter = (authLimiter) => {
  const router = express.Router();

  router.post('/register', authLimiter, registerValidator, validateRequest, register);
  router.post('/login', authLimiter, loginValidator, validateRequest, login);
  router.post('/logout', logout);
  router.get('/me', protect, getMe);
  router.put('/account', protect, updateAccountValidator, validateRequest, updateAccount);

  return router;
};

module.exports = createAuthRouter;
