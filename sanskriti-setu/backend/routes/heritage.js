const express = require('express');
const HeritageSite = require('../models/HeritageSite');

const router = express.Router();

// POST /api/heritage/scan   { hint?: "vittala temple" }
//
// Heritage Lens is meant to identify a monument from a camera photo
// using computer vision. Running real image recognition needs a vision
// model/API this MVP does not wire up, so recognition is simulated:
// an optional text "hint" (e.g. a filename or a quick voice/typed note
// from the camera screen) is matched against verified site data; with
// no hint it demos with a rotating seeded site. This route is the
// single place to plug in a real CV service later - the response
// shape below is what the frontend already expects.
router.post('/scan', async (req, res, next) => {
  try {
    const { hint } = req.body;
    let site = null;

    if (hint) {
      site = await HeritageSite.findOne({ name: new RegExp(hint, 'i') });
    }
    if (!site) {
      const count = await HeritageSite.countDocuments();
      if (count === 0) return res.status(404).json({ message: 'No heritage sites seeded yet' });
      const random = Math.floor(Math.random() * count);
      site = await HeritageSite.findOne().skip(random);
    }

    res.json({ site, note: 'Simulated recognition for demo purposes (MVP).' });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const sites = await HeritageSite.find().sort({ createdAt: -1 });
    res.json({ count: sites.length, sites });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
