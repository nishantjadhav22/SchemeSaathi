const { body } = require('express-validator');

const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

const MOBILE_REGEX = /^[6-9]\d{9}$/;

const registerValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s.'-]+$/)
    .withMessage('Full name can only contain letters, spaces, dots, hyphens, and apostrophes'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .toLowerCase(),

  body('mobileNumber')
    .optional({ values: 'falsy' })
    .trim()
    .matches(MOBILE_REGEX)
    .withMessage('Mobile number must be a valid 10-digit Indian number starting with 6-9'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(STRONG_PASSWORD_REGEX)
    .withMessage(
      'Password must include uppercase, lowercase, number, and special character'
    ),

  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),

  body('acceptedTerms').custom((value) => {
    if (value !== true && value !== 'true') {
      throw new Error('You must accept the Terms of Service and Privacy Policy');
    }
    return true;
  }),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .toLowerCase(),

  body('password').notEmpty().withMessage('Password is required'),

  body('rememberMe').optional().isBoolean().withMessage('Remember login must be boolean'),
];

const updateAccountValidator = [
  body('fullName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Full name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),

  body('mobileNumber')
    .optional({ nullable: true })
    .trim()
    .custom((value) => {
      if (value && !MOBILE_REGEX.test(value)) {
        throw new Error('Mobile number must be a valid 10-digit Indian number starting with 6-9');
      }
      return true;
    }),

  body('newPassword')
    .optional({ values: 'falsy' })
    .matches(STRONG_PASSWORD_REGEX)
    .withMessage(
      'New password must be at least 8 characters and include uppercase, lowercase, number, and special character'
    ),

  body('currentPassword')
    .if(body('newPassword').notEmpty())
    .notEmpty()
    .withMessage('Current password is required to set a new password'),

  body('confirmNewPassword')
    .if(body('newPassword').notEmpty())
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('New passwords do not match');
      }
      return true;
    }),
];

module.exports = {
  registerValidator,
  loginValidator,
  updateAccountValidator,
  STRONG_PASSWORD_REGEX,
  MOBILE_REGEX,
};
