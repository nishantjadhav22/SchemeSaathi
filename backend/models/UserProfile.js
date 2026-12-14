const mongoose = require('mongoose');

const userProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    pinCode: {
      type: String,
      trim: true,
      default: '',
    },
    incomeCertificateAvailable: {
      type: Boolean,
      default: false,
    },
    academicYear: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    employmentStatus: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    businessOwnership: {
      ownsBusiness: { type: Boolean, default: false },
      businessType: { type: String, trim: true, maxlength: 120, default: '' },
      udyamRegistered: { type: Boolean, default: false },
    },
    farmerDetails: {
      isFarmer: { type: Boolean, default: false },
      landHoldingAcres: { type: Number, min: 0, max: 10000, default: null },
      cropType: { type: String, trim: true, maxlength: 120, default: '' },
    },
    state: { type: String, trim: true, default: '' },
    district: { type: String, trim: true, default: '' },
    occupation: { type: String, trim: true, default: '' },
    annualFamilyIncome: { type: Number, default: null },
    age: { type: Number, default: null },
    category: { type: String, trim: true, default: '' },
    gender: { type: String, trim: true, default: '' },
    education: { type: String, trim: true, default: '' },
    educationStatus: { type: String, trim: true, default: '' },
    profileCompletionPercentage: { type: Number, min: 0, max: 100, default: 0 },
  },
  {
    timestamps: true,
  }
);

userProfileSchema.index({ state: 1, district: 1 });

const UserProfile = mongoose.model('UserProfile', userProfileSchema);

module.exports = UserProfile;
