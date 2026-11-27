const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_POSITIONS = new Set(['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Any']);
const ALLOWED_LEVELS = new Set(['Beginner', 'Intermediate', 'Advanced', 'Professional']);
const LEVEL_SCORE_MAP = {
  Beginner: 20,
  Intermediate: 45,
  Advanced: 70,
  Professional: 95,
};

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  keyGenerator: (req) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `login:${ip}:${rawEmail}`;
  },
  message: (mins) => `Too many login attempts. Please try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
});

const registerLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  keyGenerator: (req) => `register:${req.ip || req.socket?.remoteAddress || 'unknown'}`,
  message: (mins) => `Too many registration attempts. Please try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
});

const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ id: String(id) }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
};

const isSafeHttpUrl = (value) => {
  if (value === '') return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const formatAuthResponse = (user, includeToken = true) => {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    position: user.position,
    level: user.level,
    levelScore: user.levelScore,
    avatar: user.avatar,
    bio: user.bio,
    matchesPlayed: user.matchesPlayed,
    matchesHosted: user.matchesHosted,
    location: user.location,
  };
  if (includeToken) {
    payload.token = generateToken(user._id);
  }
  return payload;
};

// @route POST /api/auth/register
router.post('/register', registerLimiter, async (req, res) => {
  try {
    const { name, email, password, position, level } = req.body || {};

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      return res.status(400).json({ message: 'Name must be between 2 and 50 characters' });
    }

    if (!normalizedEmail || !EMAIL_RE.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (password.length > 100) {
      return res.status(400).json({ message: 'Password must be 100 characters or fewer' });
    }

    const selectedPosition = typeof position === 'string' && ALLOWED_POSITIONS.has(position)
      ? position
      : 'Any';
    const selectedLevel = typeof level === 'string' && ALLOWED_LEVELS.has(level)
      ? level
      : 'Beginner';

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      position: selectedPosition,
      level: selectedLevel,
      levelScore: LEVEL_SCORE_MAP[selectedLevel] ?? 20,
    });

    res.status(201).json(formatAuthResponse(user, true));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'User already exists with this email' });
    }
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors || {})[0]?.message || 'Invalid registration data';
      return res.status(400).json({ message: firstMsg });
    }
    console.error('Register error:', error);
    res.status(500).json({ message: 'Registration failed due to a server error' });
  }
});

// @route POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    if (!EMAIL_RE.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    loginLimiter.resetKey(req);
    res.json(formatAuthResponse(user, true));
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed due to a server error' });
  }
});

// @route GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('joinedMatches', 'title date status location format')
      .populate('hostedMatches', 'title date status location format');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Fetch current user error:', error);
    res.status(500).json({ message: 'Failed to load user profile' });
  }
});

// @route PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, bio, position, level, location, avatar } = req.body || {};
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 50) {
        return res.status(400).json({ message: 'Name must be between 2 and 50 characters' });
      }
      user.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== 'string' || bio.length > 300) {
        return res.status(400).json({ message: 'Bio must be 300 characters or fewer' });
      }
      user.bio = bio.trim();
    }

    if (position !== undefined) {
      if (typeof position !== 'string' || !ALLOWED_POSITIONS.has(position)) {
        return res.status(400).json({ message: 'Invalid position selected' });
      }
      user.position = position;
    }

    if (level !== undefined) {
      if (typeof level !== 'string' || !ALLOWED_LEVELS.has(level)) {
        return res.status(400).json({ message: 'Invalid skill level selected' });
      }
      user.level = level;
      user.levelScore = LEVEL_SCORE_MAP[level] || 0;
    }

    if (avatar !== undefined) {
      if (typeof avatar !== 'string' || !isSafeHttpUrl(avatar.trim())) {
        return res.status(400).json({ message: 'Avatar must be a valid http(s) URL' });
      }
      user.avatar = avatar.trim();
    }

    if (location && typeof location === 'object') {
      const coords = Array.isArray(location.coordinates) &&
        location.coordinates.length === 2 &&
        location.coordinates.every((c) => typeof c === 'number' && Number.isFinite(c))
        ? location.coordinates
        : user.location?.coordinates || [0, 0];

      user.location = {
        type: 'Point',
        coordinates: coords,
        city: typeof location.city === 'string' ? location.city.trim().slice(0, 100) : '',
        address: typeof location.address === 'string' ? location.address.trim().slice(0, 200) : '',
      };
    }

    await user.save();

    res.json(formatAuthResponse(user, false));
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors || {})[0]?.message || 'Invalid profile data';
      return res.status(400).json({ message: firstMsg });
    }
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

module.exports = router;
