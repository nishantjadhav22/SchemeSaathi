const mongoose = require('mongoose');

const RULE_OPERATORS = [
  'eq',
  'neq',
  'in',
  'not_in',
  'gte',
  'lte',
  'between',
  'contains',
  'boolean_true',
];

const RULE_FIELDS = [
  'age',
  'annualFamilyIncome',
  'state',
  'district',
  'education',
  'educationStatus',
  'occupation',
  'category',
  'gender',
  'hasDisability',
  'disabilityPercentage',
  'employmentStatus',
  'ownsBusiness',
  'isFarmer',
  'landHoldingAcres',
  'incomeCertificateAvailable',
  'maritalStatus',
  'custom',
];

const ruleConditionSchema = new mongoose.Schema(
  {
    field: {
      type: String,
      required: true,
      enum: RULE_FIELDS,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    operator: {
      type: String,
      required: true,
      enum: RULE_OPERATORS,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    mandatory: {
      type: Boolean,
      default: true,
    },
    group: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { _id: false }
);

const eligibilityRuleSchema = new mongoose.Schema(
  {
    scheme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scheme',
      required: true,
      unique: true,
    },
    logicOperator: {
      type: String,
      enum: ['AND', 'OR'],
      default: 'AND',
    },
    conditions: {
      type: [ruleConditionSchema],
      default: [],
    },
    minAge: { type: Number, min: 0, max: 120, default: null },
    maxAge: { type: Number, min: 0, max: 120, default: null },
    maxIncome: { type: Number, min: 0, default: null },
    allowedStates: { type: [String], default: [] },
    allowedDistricts: { type: [String], default: [] },
    allowedEducations: { type: [String], default: [] },
    allowedEducationStatuses: { type: [String], default: [] },
    allowedOccupations: { type: [String], default: [] },
    allowedCategories: { type: [String], default: [] },
    allowedGenders: { type: [String], default: [] },
    requiresDisability: { type: Boolean, default: false },
    minDisabilityPercentage: { type: Number, min: 0, max: 100, default: null },
    customNotes: { type: String, trim: true, default: '' },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const EligibilityRule = mongoose.model('EligibilityRule', eligibilityRuleSchema);

module.exports = {
  EligibilityRule,
  RULE_OPERATORS,
  RULE_FIELDS,
};
