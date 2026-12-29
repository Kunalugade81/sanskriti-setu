const express = require('express');
const Booking = require('../models/Booking');
const CultureStay = require('../models/CultureStay');
const Hotel = require('../models/Hotel');
const OwnerReward = require('../models/OwnerReward');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();
const ownerOnly = [protect, requireRole('hotel_owner', 'homestay_owner')];

function getOwnerListingModel(role) {
  return role === 'hotel_owner' ? Hotel : CultureStay;
}

function getOwnerListingType(role) {
  return role === 'hotel_owner' ? 'Hotel' : 'CultureStay';
}

router.get('/dashboard', ...ownerOnly, async (req, res, next) => {
  try {
    const Model = getOwnerListingModel(req.user.role);
    const listingType = getOwnerListingType(req.user.role);
    const [listings, rewards] = await Promise.all([
      Model.find({ owner: req.user.id }).sort({ createdAt: -1 }).lean(),
      OwnerReward.find({ owner: req.user.id }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);
    const listingIds = listings.map((listing) => listing._id);
    const [reservationCount, upcomingCount] = listingIds.length
      ? await Promise.all([
        Booking.countDocuments({ listingType, listing: { $in: listingIds } }),
        Booking.countDocuments({
          listingType,
          listing: { $in: listingIds },
          status: { $ne: 'cancelled' },
          checkOut: { $gte: new Date() },
        }),
      ])
      : [0, 0];

    res.json({
      role: req.user.role,
      summary: {
        listingCount: listings.length,
        reservationCount,
        upcomingCount,
        rewardPoints: rewards.reduce((sum, reward) => sum + reward.points, 0),
      },
      listings,
      rewards,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/reservations', ...ownerOnly, async (req, res, next) => {
  try {
    const Model = getOwnerListingModel(req.user.role);
    const listingType = getOwnerListingType(req.user.role);
    const listings = await Model.find({ owner: req.user.id }).select('_id').lean();
    const listingIds = listings.map((listing) => listing._id);
    const reservations = listingIds.length
      ? await Booking.find({ listingType, listing: { $in: listingIds } })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean()
      : [];
    res.json({ count: reservations.length, reservations });
  } catch (err) {
    next(err);
  }
});

router.get('/rewards', ...ownerOnly, async (req, res, next) => {
  try {
    const history = await OwnerReward.find({ owner: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({
      total: history.reduce((sum, reward) => sum + reward.points, 0),
      history,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
