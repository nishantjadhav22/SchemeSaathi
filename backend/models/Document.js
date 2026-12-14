const mongoose = require('mongoose');

const DOCUMENT_CATEGORIES = [
  'Aadhaar Card',
  'PAN Card',
  'Income Certificate',
  'Caste Certificate',
  'Domicile Certificate',
  'Educational Certificates',
  'Marksheet',
  'Bank Passbook',
  'Disability Certificate',
  'Other',
];

const documentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: DOCUMENT_CATEGORIES,
      required: true,
    },
    detectedCategory: {
      type: String,
      trim: true,
      default: '',
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    storedFileName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 0,
    },
    ocrText: {
      type: String,
      default: '',
    },
    extractedFields: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    isReadable: {
      type: Boolean,
      default: false,
    },
    readabilityWarnings: {
      type: [String],
      default: [],
    },
    ocrEngine: {
      type: String,
      default: 'tesseract.js',
    },
    disclaimer: {
      type: String,
      default:
        'OCR checks text readability only and does not verify or authenticate official government documents.',
    },
  },
  {
    timestamps: true,
  }
);

const Document = mongoose.model('Document', documentSchema);

module.exports = {
  Document,
  DOCUMENT_CATEGORIES,
};
