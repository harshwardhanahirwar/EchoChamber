const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  speakers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  audience: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  raisedHands: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isActive: { type: Boolean, default: true },
  roomType: { type: String, enum: ['public', 'private'], default: 'public' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Room', roomSchema);
