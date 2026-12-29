const express = require('express');
const { protect, requireRole } = require('../middleware/auth');
const { awardFirstListingReward } = require('../services/ownerRewards');

// Most catalogue screens (Hotels, Culture Stay, Utsav, Crafts, Hidden
// India) need the same three endpoints: search/filter list, get one by
// id, and create (for owners). This factory avoids repeating that
// boilerplate five times.
function buildListRouter(Model, { searchFields = ['name', 'location'], ownerRole } = {}) {
  const router = express.Router();

  // GET /?q=&state=&category=
  router.get('/', async (req, res, next) => {
    try {
      const { state, category, type } = req.query;
      const rawQuery = req.query.q;
      if (rawQuery !== undefined && typeof rawQuery !== 'string') {
        return res.status(400).json({ message: 'Search query must be a single text value' });
      }
      const q = typeof rawQuery === 'string' ? rawQuery.trim() : '';
      if (q.length > 120) {
        return res.status(400).json({ message: 'Search query must be 120 characters or fewer' });
      }
      const filter = {};

      if (state) filter.state = new RegExp(`^${state}$`, 'i');
      if (category) filter.category = category;
      if (type) filter.type = type;

      if (q) {
        const terms = q.split(/\s+/).map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        filter.$and = terms.map((term) => ({
          $or: searchFields.map((field) => ({ [field]: new RegExp(term, 'i') })),
        }));
      }

      const items = await Model.find(filter).sort({ createdAt: -1 });
      res.json({ count: items.length, items });
    } catch (err) {
      next(err);
    }
  });

  if (ownerRole) {
    router.get('/mine', protect, requireRole(ownerRole), async (req, res, next) => {
      try {
        const items = await Model.find({ owner: req.user.id }).sort({ createdAt: -1 });
        res.json({ count: items.length, items });
      } catch (err) {
        next(err);
      }
    });
  }

  router.get('/:id', async (req, res, next) => {
    try {
      const item = await Model.findById(req.params.id);
      if (!item) return res.status(404).json({ message: 'Not found' });
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  if (ownerRole) {
    router.post('/', protect, requireRole(ownerRole), async (req, res, next) => {
      try {
        const item = await Model.create({ ...req.body, owner: req.user.id });
        await awardFirstListingReward(req.user.id, req.user.role);
        res.status(201).json({ item });
      } catch (err) {
        next(err);
      }
    });

    router.put('/:id', protect, requireRole(ownerRole), async (req, res, next) => {
      try {
        const fields = [
          'name', 'type', 'location', 'state', 'pricePerNight', 'rating',
          'reviewCount', 'imageUrl', 'amenities', 'isEcoFriendly',
          'imageUrls', 'videoUrls', 'ecoPointsPerNight', 'description',
          'tags', 'hostName',
        ];
        const updates = {};
        fields.forEach((field) => {
          if (Model.schema.path(field) && req.body[field] !== undefined) {
            updates[field] = req.body[field];
          }
        });
        const item = await Model.findOneAndUpdate(
          { _id: req.params.id, owner: req.user.id },
          updates,
          { new: true, runValidators: true }
        );
        if (!item) return res.status(404).json({ message: 'Listing not found' });
        res.json({ item });
      } catch (err) {
        next(err);
      }
    });

    router.delete('/:id', protect, requireRole(ownerRole), async (req, res, next) => {
      try {
        const item = await Model.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
        if (!item) return res.status(404).json({ message: 'Listing not found' });
        res.json({ message: 'Listing deleted' });
      } catch (err) {
        next(err);
      }
    });
  }

  return router;
}

module.exports = buildListRouter;
