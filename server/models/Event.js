const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  proposedDates: [{
    hebrewDate: {
      day: Number,
      month: Number,
      year: Number
    },
    gregorianDate: Date,
    votes: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      canAttend: Boolean
    }]
  }],
  selectedDate: {
    hebrewDate: {
      day: Number,
      month: Number,
      year: Number
    },
    gregorianDate: Date
  },
  location: {
    type: String,
    default: ''
  },
  menu: {
    type: String,
    default: ''
  },
  foodContributions: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    item: String
  }],
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['draft', 'voting', 'confirmed', 'completed'],
    default: 'draft'
  },
  messages: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Event', eventSchema);

