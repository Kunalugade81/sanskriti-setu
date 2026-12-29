const express = require('express');
const { EmergencyContact, SosAlert } = require('../models/EmergencyContact');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/kawach/contacts?state=Karnataka
router.get('/contacts', async (req, res, next) => {
  try {
    const { state } = req.query;
    const filter = state ? { $or: [{ state }, { state: 'All India' }] } : {};
    const contacts = await EmergencyContact.find(filter);
    res.json({ contacts });
  } catch (err) {
    next(err);
  }
});

// POST /api/kawach/sos  - "SOS Emergency" button
router.post('/sos', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const { lat, lng, label } = req.body;
    const alert = await SosAlert.create({
      user: req.user.id,
      location: { lat, lng, label },
    });
    res.status(201).json({
      alert,
      message: 'SOS alert recorded in this demo. Emergency services were not contacted; call a listed emergency number now.',
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/kawach/sos/:id/resolve
router.put('/sos/:id/resolve', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const alert = await SosAlert.findOne({ _id: req.params.id, user: req.user.id });
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    alert.status = 'resolved';
    await alert.save();
    res.json({ alert });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
