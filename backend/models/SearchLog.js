const mongoose = require('mongoose');

const searchLogSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    language: {
      type: String,
      trim: true,
      default: 'en',
    },
    resultsCount: {
      type: Number,
      default: 0,
    },
    source: {
      type: String,
      enum: ['explore', 'voice', 'ai_chat', 'eligibility_check'],
      default: 'explore',
    },
    failedCriteriaFields: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

searchLogSchema.index({ createdAt: -1 });
searchLogSchema.index({ query: 1 });

const SearchLog = mongoose.model('SearchLog', searchLogSchema);

module.exports = SearchLog;
