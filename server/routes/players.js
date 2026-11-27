const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route GET /api/players - Get all players with optional filters
router.get('/', async (req, res) => {
  try {
    const { level, position, lat, lng, radius = 30, page = 1, limit = 20 } = req.query;

    let filter = {};
    if (level) filter.level = level;
    if (position && position !== 'Any') filter.position = position;

    if (lat && lng) {
      const coordinates = [parseFloat(lng), parseFloat(lat)];
      const radiusInMeters = parseFloat(radius) * 1000;

      const players = await User.find({
        ...filter,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates },
            $maxDistance: radiusInMeters,
          },
        },
      })
        .select('-password -email -joinedMatches -hostedMatches')
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit));

      return res.json({ players, total: players.length });
    }

    const total = await User.countDocuments(filter);
    const players = await User.find(filter)
      .select('-password -email -joinedMatches -hostedMatches')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({ players, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route GET /api/players/:id - Get player profile
router.get('/:id', async (req, res) => {
  try {
    const player = await User.findById(req.params.id)
      .select('-password -email')
      .populate('joinedMatches', 'title date status format location')
      .populate('hostedMatches', 'title date status format location');

    if (!player) return res.status(404).json({ message: 'Player not found' });
    res.json(player);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
