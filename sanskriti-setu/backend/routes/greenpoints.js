const express = require('express');
const GreenPointsLedger = require('../models/GreenPointsLedger');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/green-points/me  - total + history for the Green Points screen
router.get('/me', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const history = await GreenPointsLedger.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ total: user.greenPoints, history });
  } catch (err) {
    next(err);
  }
});

// POST /api/green-points/redeem  - spend points on a reward
router.post('/redeem', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const { points, reason } = req.body;
    const user = await User.findById(req.user.id);

    if (!Number.isInteger(points) || points <= 0) {
      return res.status(400).json({ message: 'points must be a positive whole number' });
    }
    if (user.greenPoints < points) {
      return res.status(400).json({ message: 'Not enough Green Points' });
    }

    user.greenPoints -= points;
    await user.save();
    await GreenPointsLedger.create({
      user: req.user.id,
      points: -points,
      reason: reason || 'Redeemed reward',
    });

    res.json({ total: user.greenPoints });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
