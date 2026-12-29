const mongoose = require('mongoose');

// "Culture Stay" = homestays that let tourists live local
const cultureStaySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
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
    tags: [{ type: String }], // e.g. "Local Food", "Cultural Experience", "Nature"
    hostName: { type: String },
    description: { type: String, default: '' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CultureStay', cultureStaySchema);
