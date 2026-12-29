const express = require('express');
const AtithiChat = require('../models/AtithiChat');
const { protect, requireRole } = require('../middleware/auth');
const { buildReply } = require('../services/localAtithi');

const router = express.Router();

router.post('/ask', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!message) return res.status(400).json({ message: 'message is required' });
    if (message.length > 1000) {
      return res.status(400).json({ message: 'message must be 1000 characters or fewer' });
    }

    const history = await AtithiChat.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();
    history.reverse();

    const { reply } = buildReply(message, history);
    const [userMessage, assistantMessage] = await Promise.all([
      AtithiChat.create({ user: req.user.id, role: 'user', message }),
      AtithiChat.create({ user: req.user.id, role: 'assistant', message: reply }),
    ]);

    res.json({
      reply,
      places: [],
      mode: 'local',
      messages: [userMessage._id, assistantMessage._id],
    });
  } catch (err) {
    next(err);
  }
});

router.get('/history', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const history = await AtithiChat.find({ user: req.user.id }).sort({ createdAt: 1 });
    res.json({ history });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
