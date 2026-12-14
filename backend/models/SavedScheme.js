const mongoose = require('mongoose');

const savedSchemeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    scheme: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scheme',
      required: true,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

savedSchemeSchema.index({ user: 1, scheme: 1 }, { unique: true });

const SavedScheme = mongoose.model('SavedScheme', savedSchemeSchema);

module.exports = SavedScheme;
