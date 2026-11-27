const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name must be 50 characters or fewer'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  avatar: {
    type: String,
    default: '',
  },
  position: {
    type: String,
    enum: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Any'],
    default: 'Any',
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Professional'],
    default: 'Beginner',
  },
  levelScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  bio: {
    type: String,
    default: '',
    maxlength: 300,
  },
  matchesPlayed: {
    type: Number,
    default: 0,
  },
  matchesHosted: {
    type: Number,
    default: 0,
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0],
    },
    city: { type: String, default: '' },
    address: { type: String, default: '' },
  },
  joinedMatches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Match' }],
  hostedMatches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Match' }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.index({ location: '2dsphere' });

// Strip password hash and internal version key from serialized user objects
const stripSensitive = (_doc, ret) => {
  delete ret.password;
  delete ret.__v;
  return ret;
};
userSchema.set('toJSON', { transform: stripSensitive });
userSchema.set('toObject', { transform: stripSensitive });

// Hash password before save (Mongoose 9: async hooks use Promise, no next())
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password safely
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (typeof enteredPassword !== 'string' || !this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
