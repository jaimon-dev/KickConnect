const express = require('express');
const Match = require('../models/Match');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route GET /api/matches - Get all upcoming matches (with optional geo filter)
router.get('/', async (req, res) => {
  try {
    const { lat, lng, radius = 50, level, format, status = 'upcoming', page = 1, limit = 20 } = req.query;

    let query = { status };
    let sortOption = { date: 1 };

    // Use start of today (midnight) so matches scheduled for today
    // are never hidden because the exact match time already passed
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Geo near query if coordinates provided
    if (lat && lng) {
      const coordinates = [parseFloat(lng), parseFloat(lat)];
      const radiusInMeters = parseFloat(radius) * 1000; // km to meters

      const matches = await Match.find({
        ...query,
        ...(level && level !== 'Any' ? { levelRequired: { $in: [level, 'Any'] } } : {}),
        ...(format ? { format } : {}),
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates },
            $maxDistance: radiusInMeters,
          },
        },
        date: { $gte: startOfToday },
      })
        .populate('host', 'name avatar level position')
        .populate('players.user', 'name avatar level')
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));

      return res.json({ matches, total: matches.length });
    }

    // No geo filter
    const filter = {
      ...query,
      ...(level && level !== 'Any' ? { levelRequired: { $in: [level, 'Any'] } } : {}),
      ...(format ? { format } : {}),
      date: { $gte: startOfToday },
    };

    const total = await Match.countDocuments(filter);
    const matches = await Match.find(filter)
      .populate('host', 'name avatar level position')
      .populate('players.user', 'name avatar level')
      .sort(sortOption)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({ matches, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ⚠️ IMPORTANT: This route MUST stay before /:id
// If placed after, Express matches 'user' as the :id param and this never runs
// @route GET /api/matches/user/my-matches - Get current user's matches
router.get('/user/my-matches', protect, async (req, res) => {
  try {
    const hosted = await Match.find({ host: req.user._id })
      .populate('players.user', 'name avatar level')
      .sort({ date: -1 });

    const joined = await Match.find({
      'players.user': req.user._id,
      host: { $ne: req.user._id },
    })
      .populate('host', 'name avatar level')
      .sort({ date: -1 });

    res.json({ hosted, joined });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/matches/:id - Get single match
router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('host', 'name avatar level position bio matchesHosted')
      .populate('players.user', 'name avatar level position');

    if (!match) return res.status(404).json({ message: 'Match not found' });
    res.json(match);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route POST /api/matches - Create a match
router.post('/', protect, async (req, res) => {
  try {
    const {
      title, description, location, date, time, duration,
      format, totalSlots, levelRequired, entryFee, tags
    } = req.body;

    const match = await Match.create({
      title,
      description,
      host: req.user._id,
      location: {
        type: 'Point',
        coordinates: location.coordinates,
        address: location.address || '',
        city: location.city || '',
        venueName: location.venueName || '',
      },
      date: new Date(date),
      time,
      duration: duration || 90,
      format: format || '7v7',
      totalSlots,
      levelRequired: levelRequired || 'Any',
      entryFee: entryFee || 0,
      tags: tags || [],
      players: [{ user: req.user._id }], // Host auto-joins
    });

    // Update host stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { matchesHosted: 1 },
      $push: { hostedMatches: match._id, joinedMatches: match._id },
    });

    const populated = await match.populate([
      { path: 'host', select: 'name avatar level position' },
      { path: 'players.user', select: 'name avatar level' },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route PUT /api/matches/:id/join - Join a match
router.put('/:id/join', protect, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    if (match.status !== 'upcoming') {
      return res.status(400).json({ message: 'Match is no longer accepting players' });
    }

    const alreadyJoined = match.players.some(
      (p) => p.user.toString() === req.user._id.toString()
    );
    if (alreadyJoined) {
      return res.status(400).json({ message: 'You already joined this match' });
    }

    if (match.players.length >= match.totalSlots) {
      return res.status(400).json({ message: 'Match is full' });
    }

    match.players.push({ user: req.user._id });
    await match.save();

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { matchesPlayed: 1 },
      $push: { joinedMatches: match._id },
    });

    const populated = await match.populate([
      { path: 'host', select: 'name avatar level position' },
      { path: 'players.user', select: 'name avatar level' },
    ]);

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route PUT /api/matches/:id/leave - Leave a match
router.put('/:id/leave', protect, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    if (match.host.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Host cannot leave the match. Cancel it instead.' });
    }

    match.players = match.players.filter(
      (p) => p.user.toString() !== req.user._id.toString()
    );
    await match.save();

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { matchesPlayed: -1 },
      $pull: { joinedMatches: match._id },
    });

    res.json({ message: 'Left match successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route PUT /api/matches/:id/cancel - Cancel a match (host only)
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    if (match.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only host can cancel the match' });
    }

    match.status = 'cancelled';
    await match.save();

    res.json({ message: 'Match cancelled', match });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route DELETE /api/matches/:id - Delete a match (host only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    if (match.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only host can delete the match' });
    }

    await match.deleteOne();

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { hostedMatches: match._id, joinedMatches: match._id },
    });

    res.json({ message: 'Match deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
