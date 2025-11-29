const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  hebrewDate: {
    day: { type: Number, required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true }
  },
  gregorianDate: {
    type: Date,
    required: true
  },
  numberOfMattresses: {
    type: Number,
    default: 0,
    min: 0,
    max: 2
  },
  numberOfCribs: {
    type: Number,
    default: 0,
    min: 0,
    max: 2
  },
  helpWithFood: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'confirmed'
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for efficient queries
reservationSchema.index({ roomId: 1, gregorianDate: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);

