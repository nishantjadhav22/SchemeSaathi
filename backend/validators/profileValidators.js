const { body } = require('express-validator');
const {
  OCCUPATION_OPTIONS,
  GENDER_OPTIONS,
  SOCIAL_CATEGORY_OPTIONS,
  EDUCATION_QUALIFICATION_OPTIONS,
  EDUCATION_STATUS_OPTIONS,
} = require('../models/User');
const { calculateAge } = require('../utils/calculateAge');

const VALID_EDUCATION = EDUCATION_QUALIFICATION_OPTIONS.filter(Boolean);
const VALID_EDUCATION_STATUS = EDUCATION_STATUS_OPTIONS.filter(Boolean);
const VALID_GENDERS = GENDER_OPTIONS;
const VALID_CATEGORIES = SOCIAL_CATEGORY_OPTIONS;
const VALID_MARITAL = ['', 'Single', 'Married', 'Widowed', 'Divorced', 'Separated', 'Prefer not to say'];

const commonOptionalProfileRules = [
  body('gender')
    .optional({ nullable: true })
    .trim()
    .isIn(VALID_GENDERS)
    .withMessage('Invalid gender selection'),

  body('incomeCategory')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Income category cannot exceed 100 characters'),

  body('institutionName')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Institution name cannot exceed 150 characters'),

  body('category')
    .optional({ nullable: true })
    .trim()
    .isIn(VALID_CATEGORIES)
    .withMessage('Invalid social category selection'),

  body('disabilityDetails').optional({ nullable: true }).isObject().withMessage('Invalid disability details format'),
  body('disabilityDetails.hasDisability')
    .optional()
    .isBoolean()
    .withMessage('hasDisability must be a boolean'),
  body('disabilityDetails.type')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Disability type cannot exceed 120 characters'),
  body('disabilityDetails.percentage')
    .optional({ nullable: true, values: 'null' })
    .custom((val) => {
      if (val === '' || val === null || val === undefined) return true;
      const num = Number(val);
      if (Number.isNaN(num) || num < 0 || num > 100) {
        throw new Error('Disability percentage must be between 0 and 100');
      }
      return true;
    }),

  body('familyDetails').optional({ nullable: true }).isObject().withMessage('Invalid family details format'),
  body('familyDetails.maritalStatus')
    .optional({ nullable: true })
    .trim()
    .isIn(VALID_MARITAL)
    .withMessage('Invalid marital status'),
  body('familyDetails.familySize')
    .optional({ nullable: true, values: 'null' })
    .custom((val) => {
      if (val === '' || val === null || val === undefined) return true;
      const num = Number(val);
      if (!Number.isInteger(num) || num < 1 || num > 30) {
        throw new Error('Family size must be a whole number between 1 and 30');
      }
      return true;
    }),
  body('familyDetails.dependents')
    .optional({ nullable: true, values: 'null' })
    .custom((val) => {
      if (val === '' || val === null || val === undefined) return true;
      const num = Number(val);
      if (!Number.isInteger(num) || num < 0 || num > 25) {
        throw new Error('Number of dependents must be a whole number between 0 and 25');
      }
      return true;
    }),
];

const createProfileValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),

  body('dateOfBirth')
    .notEmpty()
    .withMessage('Date of birth is required')
    .custom((value) => {
      const age = calculateAge(value);
      if (age === null) {
        throw new Error('Please enter a valid date of birth in the past');
      }
      return true;
    }),

  body('state')
    .trim()
    .notEmpty()
    .withMessage('State is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2 and 100 characters'),

  body('district')
    .trim()
    .notEmpty()
    .withMessage('District is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('District must be between 2 and 100 characters'),

  body('annualFamilyIncome')
    .custom((value) => {
      if (value === '' || value === null || value === undefined) {
        throw new Error('Annual family income is required');
      }
      const num = Number(value);
      if (Number.isNaN(num) || num < 0) {
        throw new Error('Annual family income must be a valid non-negative number');
      }
      if (num > 1000000000) {
        throw new Error('Annual family income value is unrealistically high');
      }
      return true;
    }),

  body('education')
    .trim()
    .notEmpty()
    .withMessage('Education qualification is required')
    .isIn(VALID_EDUCATION)
    .withMessage('Please select a valid education qualification'),

  body('educationStatus')
    .trim()
    .notEmpty()
    .withMessage('Current education status is required')
    .isIn(VALID_EDUCATION_STATUS)
    .withMessage('Please select a valid education status'),

  body('course')
    .trim()
    .notEmpty()
    .withMessage('Course or stream is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Course or stream must be between 2 and 120 characters'),

  body('occupation')
    .trim()
    .notEmpty()
    .withMessage('Occupation is required')
    .isIn(OCCUPATION_OPTIONS)
    .withMessage('Please select a valid occupation'),

  ...commonOptionalProfileRules,
];

const updateProfileValidator = [
  body('fullName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Full name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),

  body('dateOfBirth')
    .optional()
    .notEmpty()
    .withMessage('Date of birth cannot be empty')
    .custom((value) => {
      const age = calculateAge(value);
      if (age === null) {
        throw new Error('Please enter a valid date of birth in the past');
      }
      return true;
    }),

  body('state')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('State cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2 and 100 characters'),

  body('district')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('District cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('District must be between 2 and 100 characters'),

  body('annualFamilyIncome')
    .optional()
    .custom((value) => {
      if (value === '' || value === null || value === undefined) {
        throw new Error('Annual family income cannot be empty');
      }
      const num = Number(value);
      if (Number.isNaN(num) || num < 0) {
        throw new Error('Annual family income must be a valid non-negative number');
      }
      if (num > 1000000000) {
        throw new Error('Annual family income value is unrealistically high');
      }
      return true;
    }),

  body('education')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Education qualification cannot be empty')
    .isIn(VALID_EDUCATION)
    .withMessage('Please select a valid education qualification'),

  body('educationStatus')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Current education status cannot be empty')
    .isIn(VALID_EDUCATION_STATUS)
    .withMessage('Please select a valid education status'),

  body('course')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Course or stream cannot be empty')
    .isLength({ min: 2, max: 120 })
    .withMessage('Course or stream must be between 2 and 120 characters'),

  body('occupation')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Occupation cannot be empty')
    .isIn(OCCUPATION_OPTIONS)
    .withMessage('Please select a valid occupation'),

  ...commonOptionalProfileRules,
];

module.exports = {
  createProfileValidator,
  updateProfileValidator,
};
