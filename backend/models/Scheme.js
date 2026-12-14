const mongoose = require('mongoose');

const SCHEME_CATEGORIES = [
  'Education',
  'Agriculture',
  'Women Welfare',
  'Healthcare',
  'Housing',
  'Employment',
  'Business and Entrepreneurship',
  'Senior Citizens',
  'Social Welfare',
];

const GOVERNMENT_LEVELS = ['Central', 'State'];

const VERIFICATION_STATUSES = [
  'Verified',
  'Pending Review',
  'Needs Reverification',
  'Flagged',
];

const requiredDocumentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      trim: true,
      default: 'Other',
    },
    mandatory: {
      type: Boolean,
      default: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { _id: false }
);

const schemeSchema = new mongoose.Schema(
  {
    schemeName: {
      type: String,
      required: [true, 'Scheme name is required'],
      trim: true,
      maxlength: [200, 'Scheme name cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Scheme description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Scheme category is required'],
      enum: SCHEME_CATEGORIES,
    },
    governmentLevel: {
      type: String,
      required: [true, 'Government level is required'],
      enum: GOVERNMENT_LEVELS,
      default: 'State',
    },
    department: {
      type: String,
      required: [true, 'Government department is required'],
      trim: true,
      maxlength: 200,
    },
    state: {
      type: String,
      required: [true, 'Applicable state is required'],
      trim: true,
      default: 'Maharashtra',
    },
    districtRestrictions: {
      type: [String],
      default: [],
    },
    benefitsSummary: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    benefits: {
      type: [String],
      default: [],
    },
    eligibilityRules: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EligibilityRule',
      default: null,
    },
    eligibilitySummary: {
      type: [String],
      default: [],
    },
    requiredDocuments: {
      type: [requiredDocumentSchema],
      default: [],
    },
    applicationSteps: {
      type: [String],
      default: [],
    },
    importantInstructions: {
      type: [String],
      default: [],
    },
    officialApplicationUrl: {
      type: String,
      required: [true, 'Official application URL is required'],
      trim: true,
    },
    officialSourceUrl: {
      type: String,
      required: [true, 'Official source URL is required'],
      trim: true,
    },
    helpline: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    deadline: {
      type: Date,
      default: null,
    },
    deadlineNote: {
      type: String,
      trim: true,
      maxlength: 200,
      default: 'Ongoing / Refer to official portal',
    },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: 'Verified',
    },
    lastVerifiedAt: {
      type: Date,
      default: Date.now,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    saveCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

schemeSchema.index({ category: 1, state: 1, isActive: 1 });
schemeSchema.index({ governmentLevel: 1, isActive: 1 });
schemeSchema.index({
  schemeName: 'text',
  shortDescription: 'text',
  description: 'text',
  department: 'text',
  category: 'text',
  tags: 'text',
});

const Scheme = mongoose.model('Scheme', schemeSchema);

module.exports = {
  Scheme,
  SCHEME_CATEGORIES,
  GOVERNMENT_LEVELS,
  VERIFICATION_STATUSES,
};
