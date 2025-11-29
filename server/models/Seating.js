const mongoose = require('mongoose');

const seatingSchema = new mongoose.Schema({
  hebrewDate: {
    day: { type: Number, required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true }
  },
  gregorianDate: {
    type: Date,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mainTable: {
    head: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    left: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    right: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    bottom: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  additionalTable: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  version: {
    type: Number,
    default: 1
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Seating', seatingSchema);

