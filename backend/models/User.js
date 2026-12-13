const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { calculateAge, deriveIncomeCategory } = require('../utils/calculateAge');
const { calculateProfileCompletion } = require('../utils/profileCompletion');

const OCCUPATION_OPTIONS = [
  'Student',
  'Farmer',
  'Business Owner',
  'Self Employed',
  'Private Employee',
  'Government Employee',
  'Unemployed',
  'Other',
];

const GENDER_OPTIONS = ['', 'Male', 'Female', 'Non-Binary', 'Other', 'Prefer not to say'];

const SOCIAL_CATEGORY_OPTIONS = ['', 'General', 'OBC', 'SC', 'ST', 'EWS', 'Prefer not to say'];

const EDUCATION_QUALIFICATION_OPTIONS = [
  '',
  'No Formal Education',
  'Below 10th',
  '10th Pass',
  '12th Pass',
  'Diploma / ITI',
  'Graduate',
  'Post Graduate',
  'Doctorate',
];

const EDUCATION_STATUS_OPTIONS = ['', 'Currently Studying', 'Completed', 'Not Studying'];

const disabilitySchema = new mongoose.Schema(
  {
    hasDisability: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
  },
  { _id: false }
);

const familySchema = new mongoose.Schema(
  {
    maritalStatus: {
      type: String,
      trim: true,
      enum: ['', 'Single', 'Married', 'Widowed', 'Divorced', 'Separated', 'Prefer not to say'],
      default: '',
    },
    familySize: {
      type: Number,
      min: 1,
      max: 30,
      default: null,
    },
    dependents: {
      type: Number,
      min: 0,
      max: 25,
      default: null,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    mobileNumber: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (val) => !val || /^[6-9]\d{9}$/.test(val),
        message: 'Mobile number must be a valid 10-digit Indian mobile number',
      },
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    acceptedTerms: {
      type: Boolean,
      required: [true, 'You must accept the Terms and Privacy Policy'],
      validate: {
        validator: (val) => val === true,
        message: 'You must accept the Terms and Privacy Policy',
      },
    },
    acceptedTermsAt: {
      type: Date,
      default: Date.now,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    age: {
      type: Number,
      min: 0,
      max: 120,
      default: null,
    },
    gender: {
      type: String,
      enum: GENDER_OPTIONS,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    district: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    annualFamilyIncome: {
      type: Number,
      min: [0, 'Annual family income cannot be negative'],
      default: null,
    },
    incomeCategory: {
      type: String,
      trim: true,
      default: '',
    },
    education: {
      type: String,
      enum: EDUCATION_QUALIFICATION_OPTIONS,
      default: '',
    },
    educationStatus: {
      type: String,
      enum: EDUCATION_STATUS_OPTIONS,
      default: '',
    },
    course: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    institutionName: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },
    occupation: {
      type: String,
      enum: ['', ...OCCUPATION_OPTIONS],
      default: '',
    },
    category: {
      type: String,
      enum: SOCIAL_CATEGORY_OPTIONS,
      default: '',
    },
    disabilityDetails: {
      type: disabilitySchema,
      default: () => ({ hasDisability: false, type: '', percentage: null }),
    },
    familyDetails: {
      type: familySchema,
      default: () => ({ maritalStatus: '', familySize: null, dependents: null }),
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    profileCompletionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function preSave(next) {
  try {
    if (this.isModified('password')) {
      const salt = await bcrypt.genSalt(12);
      this.password = await bcrypt.hash(this.password, salt);
    }

    if (this.dateOfBirth) {
      const computedAge = calculateAge(this.dateOfBirth);
      if (computedAge !== null) {
        this.age = computedAge;
      }
    }

    if (
      this.annualFamilyIncome !== null &&
      this.annualFamilyIncome !== undefined &&
      !this.incomeCategory
    ) {
      this.incomeCategory = deriveIncomeCategory(this.annualFamilyIncome) || '';
    }

    const completion = calculateProfileCompletion(this);
    this.profileCompletionPercentage = completion.percentage;
    this.profileCompleted = completion.completed;

    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = {
  User,
  OCCUPATION_OPTIONS,
  GENDER_OPTIONS,
  SOCIAL_CATEGORY_OPTIONS,
  EDUCATION_QUALIFICATION_OPTIONS,
  EDUCATION_STATUS_OPTIONS,
};
