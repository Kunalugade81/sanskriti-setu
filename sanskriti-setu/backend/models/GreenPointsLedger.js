const mongoose = require('mongoose');

// A log entry every time a user earns or spends Green Points, so the
// "Green Points" screen can show a history, not just a running total.
const greenPointsLedgerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    points: { type: Number, required: true }, // positive = earned, negative = redeemed
    reason: { type: String, required: true }, // e.g. "Stayed at eco-friendly hotel"
    relatedBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GreenPointsLedger', greenPointsLedgerSchema);
