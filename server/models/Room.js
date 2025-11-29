const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: ['החדר הראשון', 'החדר השני', 'החדר השלישי']
  },
  description: {
    type: String,
    default: ''
  },
  maxMattresses: {
    type: Number,
    default: 2
  },
  maxCribs: {
    type: Number,
    default: 2
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Room', roomSchema);

