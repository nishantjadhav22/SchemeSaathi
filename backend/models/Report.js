const mongoose = require('mongoose');

const REPORT_TYPES = [
  'suspicious_url',
  'outdated_scheme',
  'incorrect_eligibility',
  'broken_link',
  'general_feedback',
];

const REPORT_STATUSES = ['Pending', 'Under Review', 'Resolved', 'Dismissed'];

const reportSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reporterName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    reporterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    reportType: {
      type: String,
      enum: REPORT_TYPES,
      required: true,
      default: 'suspicious_url',
    },
    scheme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scheme',
      default: null,
    },
    suspiciousUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    urlCheckSummary: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    description: {
      type: String,
      required: [true, 'Report description is required'],
      trim: true,
      maxlength: 1500,
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'Pending',
    },
    adminRemarks: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ status: 1, createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);

module.exports = {
  Report,
  REPORT_TYPES,
  REPORT_STATUSES,
};
