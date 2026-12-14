const mongoose = require('mongoose');

const assistanceCentreSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    centreType: {
      type: String,
      enum: [
        'District Collectorate',
        'CSC / Maha e-Seva Kendra',
        'Social Welfare Office',
        'Student Facilitation Centre',
        'Agriculture Office',
        'Public Assistance Centre',
      ],
      default: 'Public Assistance Centre',
    },
    state: {
      type: String,
      required: true,
      trim: true,
      default: 'Maharashtra',
    },
    district: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    pinCode: {
      type: String,
      trim: true,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    officialWebsite: {
      type: String,
      trim: true,
      default: '',
    },
    workingHours: {
      type: String,
      trim: true,
      default: 'Mon - Fri, 10:00 AM - 5:30 PM',
    },
    servicesOffered: {
      type: [String],
      default: [],
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    sourceNote: {
      type: String,
      trim: true,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

assistanceCentreSchema.index({ state: 1, district: 1 });

const AssistanceCentre = mongoose.model('AssistanceCentre', assistanceCentreSchema);

module.exports = AssistanceCentre;
