const mongoose = require('mongoose');

// Reference data Heritage Lens "recognizes" a scanned monument against.
// In this MVP, recognition is simulated (see routes/heritage.js) - this
// model is the swap-in point for a real computer-vision service later.
const heritageSiteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    builtCentury: { type: String },
    imageUrl: { type: String, default: '' },
    rating: { type: Number, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    summary: { type: String, required: true },
    funFacts: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('HeritageSite', heritageSiteSchema);
