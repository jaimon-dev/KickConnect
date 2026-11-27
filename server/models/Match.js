const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Match title is required'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
    maxlength: 500,
  },
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    venueName: { type: String, default: '' },
  },
  date: {
    type: Date,
    required: [true, 'Match date is required'],
  },
  time: {
    type: String,
    required: [true, 'Match time is required'],
  },
  duration: {
    type: Number, // in minutes
    default: 90,
  },
  format: {
    type: String,
    enum: ['5v5', '6v6', '7v7', '8v8', '11v11'],
    default: '7v7',
  },
  totalSlots: {
    type: Number,
    required: true,
  },
  players: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      joinedAt: { type: Date, default: Date.now },
    },
  ],
  levelRequired: {
    type: String,
    enum: ['Any', 'Beginner', 'Intermediate', 'Advanced', 'Professional'],
    default: 'Any',
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming',
  },
  entryFee: {
    type: Number,
    default: 0,
  },
  tags: [String],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

matchSchema.index({ location: '2dsphere' });
matchSchema.index({ date: 1, status: 1 });

// Virtual for slots filled
matchSchema.virtual('slotsFilled').get(function () {
  return this.players.length;
});

// Virtual for slots available
matchSchema.virtual('slotsAvailable').get(function () {
  return this.totalSlots - this.players.length;
});

matchSchema.set('toJSON', { virtuals: true });
matchSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Match', matchSchema);
