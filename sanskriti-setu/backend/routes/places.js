const express = require('express');
const searchPlaces = require('../services/placeSearch');

const router = express.Router();

router.get('/search', async (req, res, next) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (query.length < 2) {
      return res.status(400).json({ message: 'Search query must contain at least 2 characters' });
    }
    if (query.length > 120) {
      return res.status(400).json({ message: 'Search query must be 120 characters or fewer' });
    }

    const places = await searchPlaces(query);
    res.json({
      count: places.length,
      places,
      attribution: 'Place data © OpenStreetMap contributors',
      provider: 'OpenStreetMap Nominatim',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
