const express = require('express');
const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const CultureStay = require('../models/CultureStay');
const GreenPointsLedger = require('../models/GreenPointsLedger');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

function nightsBetween(checkIn, checkOut) {
  const ms = new Date(checkOut) - new Date(checkIn);
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
}

// POST /api/bookings  - create a booking for a Hotel or CultureStay
router.post('/', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const {
      listingType, listingId, checkIn, checkOut, guests, rooms,
      contactName, contactEmail, contactPhone, specialRequests, termsAccepted,
    } = req.body;
    const guestCount = guests;
    const roomCount = rooms;
    const normalizedEmail = typeof contactEmail === 'string' ? contactEmail.trim().toLowerCase() : '';
    const normalizedPhone = typeof contactPhone === 'string' ? contactPhone.trim() : '';
    if (typeof contactName !== 'string' || contactName.trim().length < 2 || contactName.trim().length > 100) {
      return res.status(400).json({ message: 'A guest name between 2 and 100 characters is required' });
    }
    if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: 'A valid guest email address is required' });
    }
    if (normalizedPhone.length > 20 || !/^\+?[0-9 ()().-]{7,20}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: 'A valid guest phone number is required' });
    }
    if (typeof specialRequests === 'string' && specialRequests.length > 500) {
      return res.status(400).json({ message: 'Special requests must be 500 characters or fewer' });
    }
    if (termsAccepted !== true) {
      return res.status(400).json({ message: 'Please confirm the booking terms before continuing' });
    }
    if (!['Hotel', 'CultureStay'].includes(listingType)) {
      return res.status(400).json({ message: 'listingType must be Hotel or CultureStay' });
    }
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    if (!checkIn || !checkOut || Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
      return res.status(400).json({ message: 'Valid check-in and check-out dates are required' });
    }
    if (checkOutDate <= checkInDate) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }
    if (checkInDate < new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`)) {
      return res.status(400).json({ message: 'Check-in cannot be in the past' });
    }
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
      return res.status(400).json({ message: 'Guests must be a whole number between 1 and 20' });
    }
    if (!Number.isInteger(roomCount) || roomCount < 1 || roomCount > 10) {
      return res.status(400).json({ message: 'Rooms must be a whole number between 1 and 10' });
    }

    const Model = listingType === 'Hotel' ? Hotel : CultureStay;
    const listing = await Model.findById(listingId);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (listing.owner && String(listing.owner) === String(req.user.id)) {
      return res.status(400).json({ message: 'You cannot book your own listing' });
    }

    const nights = nightsBetween(checkIn, checkOut);
    const totalPrice = nights * listing.pricePerNight * roomCount;

    const booking = await Booking.create({
      user: req.user.id,
      listingType,
      listing: listing._id,
      listingName: listing.name,
      location: listing.location,
      contactName: contactName.trim(),
      contactEmail: normalizedEmail,
      contactPhone: normalizedPhone,
      specialRequests: typeof specialRequests === 'string' ? specialRequests.trim() : '',
      checkIn,
      checkOut,
      guests: guestCount,
      rooms: roomCount,
      totalPrice,
    });

    // Award Green Points for eco-friendly hotels, per the Green Points feature
    if (listingType === 'Hotel' && listing.isEcoFriendly && listing.ecoPointsPerNight) {
      const earned = listing.ecoPointsPerNight * nights;
      await GreenPointsLedger.create({
        user: req.user.id,
        points: earned,
        reason: `Booked eco-friendly stay at ${listing.name}`,
        relatedBooking: booking._id,
      });
      await User.findByIdAndUpdate(req.user.id, { $inc: { greenPoints: earned } });
    }

    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/me  - "My Bookings" screen
router.get('/me', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ count: bookings.length, bookings });
  } catch (err) {
    next(err);
  }
});

// PUT /api/bookings/:id/cancel
router.put('/:id/cancel', protect, requireRole('tourist'), async (req, res, next) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: { status: 'cancelled' } },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json({ booking });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
