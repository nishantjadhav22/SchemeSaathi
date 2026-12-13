const { User } = require('../models/User');
const generateToken = require('../utils/generateToken');
const {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  getClearCookieOptions,
} = require('../utils/cookieOptions');
const sanitizeUser = require('../utils/sanitizeUser');

/**
 * POST /api/auth/register
 * Registers a new citizen account and sets an HTTP-only auth cookie.
 */
const register = async (req, res, next) => {
  try {
    const { fullName, email, mobileNumber, password, acceptedTerms } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
        errors: {
          email: 'An account with this email address already exists.',
        },
      });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      mobileNumber: mobileNumber ? mobileNumber.trim() : '',
      password,
      acceptedTerms: acceptedTerms === true || acceptedTerms === 'true',
      acceptedTermsAt: new Date(),
    });

    const token = generateToken(user._id, false);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(false));

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Welcome to SchemeSaathi!',
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a citizen and sets an HTTP-only JWT cookie.
 */
const login = async (req, res, next) => {
  try {
    const { email, password, rememberMe = false } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id, Boolean(rememberMe));
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(Boolean(rememberMe)));

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/logout
 * Clears the HTTP-only authentication cookie.
 */
const logout = (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated citizen.
 */
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
};

/**
 * PUT /api/auth/account
 * Updates basic account settings (fullName, mobileNumber, password) for the logged-in citizen.
 */
const updateAccount = async (req, res, next) => {
  try {
    const { fullName, mobileNumber, currentPassword, newPassword } = req.body;

    const user = await User.findById(req.userId).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (fullName !== undefined) {
      user.fullName = fullName.trim();
    }

    if (mobileNumber !== undefined) {
      user.mobileNumber = mobileNumber ? mobileNumber.trim() : '';
    }

    if (newPassword) {
      const isCurrentValid = await user.comparePassword(currentPassword || '');
      if (!isCurrentValid) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
          errors: { currentPassword: 'Current password is incorrect.' },
        });
      }
      user.password = newPassword;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Account settings updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateAccount,
};
