const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    listingType: { type: String, enum: ['Hotel', 'CultureStay'], required: true },
    listing: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'listingType' },
    listingName: { type: String, required: true }, // denormalized for quick display
    location: { type: String, required: true },
    contactName: { type: String, required: true, trim: true, maxlength: 100 },
    contactEmail: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    contactPhone: { type: String, required: true, trim: true, maxlength: 20 },
    specialRequests: { type: String, trim: true, maxlength: 500, default: '' },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, default: 1 },
    rooms: { type: Number, default: 1 },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'pending', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
