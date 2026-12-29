const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['hotel', 'luxury', 'eco'], default: 'hotel' },
    location: { type: String, required: true },
    state: { type: String },
    pricePerNight: { type: Number, required: true },
    rating: { type: Number, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    reviews: [{
      author: { type: String, trim: true },
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, trim: true, maxlength: 1000 },
      createdAt: { type: Date, default: Date.now },
    }],
    imageUrl: { type: String, default: '' },
    imageUrls: [{ type: String }],
    videoUrls: [{ type: String }],
    amenities: [{ type: String }],
    isEcoFriendly: { type: Boolean, default: false },
    ecoPointsPerNight: { type: Number, default: 0 },
    description: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hotel', hotelSchema);
